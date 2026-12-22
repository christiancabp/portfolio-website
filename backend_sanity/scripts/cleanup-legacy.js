// Remove what the retired content model left in the dataset: every document of
// the old plural types, then every image or file asset that no remaining
// document references. The dataset is public, so anything left in it stays
// readable by anyone with the project id.
//
// Run from backend_sanity/.
//
//   Dry run (the default): lists what would be deleted and deletes nothing.
//     npx sanity exec scripts/cleanup-legacy.js
//   Add --with-user-token to the dry run to include drafts, which an anonymous
//   read cannot see.
//
//   Delete for real:
//     npx sanity exec scripts/cleanup-legacy.js --with-user-token -- --apply
//
// Deleting is permanent, and deleting an asset document also removes its file
// from cdn.sanity.io. To keep a private copy first (it contains other people's
// contact details, so store it outside this repository):
//     npx sanity dataset export production /path/outside/the/repo/backup.tar.gz
import {getCliClient} from 'sanity/cli'

// The retired model. Only documents of these types are ever deleted.
const LEGACY_TYPES = ['works', 'abouts', 'experiences', 'skills', 'testimonials', 'brands', 'contact']
// The current model (schemaTypes/index.ts). Used only to prove nothing in it changed.
const CURRENT_TYPES = ['profile', 'experience', 'education', 'work', 'about', 'skill']
const ASSET_TYPES = ['sanity.imageAsset', 'sanity.fileAsset']
const CHUNK = 100

const args = process.argv.slice(2)
const unknown = args.filter((a) => a !== '--apply')
const APPLY = args.includes('--apply')

// `raw` so that, with a token, drafts are listed alongside published documents.
const client = getCliClient({apiVersion: '2024-01-01', useCdn: false, perspective: 'raw'})

function fetchLegacyDocs() {
  return client.fetch(
    `*[_type in $legacy]{_id, _type, "outsideReferrers": *[references(^._id) && !(_type in $legacy)]{_id, _type}} | order(_type asc, _id asc)`,
    {legacy: LEGACY_TYPES},
  )
}

function fetchAssets() {
  return client.fetch(
    `*[_type in $assetTypes]{_id, _type, originalFilename, size, "referrers": *[references(^._id)]{_id, _type}} | order(_id asc)`,
    {assetTypes: ASSET_TYPES},
  )
}

function countCurrent() {
  return client.fetch(
    `{${CURRENT_TYPES.map((t) => `"${t}": count(*[_type == "${t}"])`).join(', ')}}`,
  )
}

// An asset may go only when every document that references it is itself being
// deleted. One reference from anything else (a current type, or a type this
// script does not know) keeps it.
function splitAssets(assets, deletedIds) {
  const remove = []
  const keep = []
  for (const asset of assets) {
    const survivors = (asset.referrers || []).filter((r) => !deletedIds.has(r._id))
    ;(survivors.length === 0 ? remove : keep).push(asset)
  }
  return {remove, keep}
}

// Refuse to continue rather than delete anything unexpected.
function assertSafe(docs, assets) {
  const overlap = LEGACY_TYPES.filter((t) => CURRENT_TYPES.includes(t))
  if (overlap.length) throw new Error(`Type lists overlap: ${overlap.join(', ')}`)

  for (const doc of docs) {
    if (!LEGACY_TYPES.includes(doc._type) || CURRENT_TYPES.includes(doc._type)) {
      throw new Error(`Refusing to delete ${doc._id}: type "${doc._type}" is not a retired type`)
    }
    if (doc.outsideReferrers?.length) {
      const who = doc.outsideReferrers.map((r) => `${r._id} (${r._type})`).join(', ')
      throw new Error(`Refusing to delete ${doc._id}: still referenced by ${who}`)
    }
  }
  for (const asset of assets) {
    if (!ASSET_TYPES.includes(asset._type)) {
      throw new Error(`Refusing to delete ${asset._id}: "${asset._type}" is not an asset type`)
    }
  }
}

const kb = (bytes) => `${Math.round((bytes || 0) / 1024)} KB`

function report(docs, split) {
  const byType = {}
  for (const doc of docs) (byType[doc._type] ||= []).push(doc._id)

  // Ids and types only: the old contact documents hold other people's details.
  console.log(`\nRetired documents: ${docs.length}`)
  for (const type of LEGACY_TYPES) {
    const ids = byType[type] || []
    console.log(`  ${type}: ${ids.length}`)
    ids.forEach((id) => console.log(`    ${id}`))
  }

  const total = split.remove.reduce((sum, a) => sum + (a.size || 0), 0)
  console.log(`\nAssets no remaining document references: ${split.remove.length} (${kb(total)})`)
  for (const a of split.remove) {
    console.log(`    ${a._id}  ${a.originalFilename || '(no filename)'}  ${kb(a.size)}`)
  }
  console.log(`\nAssets kept (still referenced): ${split.keep.length}`)
  for (const a of split.keep) {
    const by = [...new Set(a.referrers.map((r) => r._id))].join(', ')
    console.log(`    ${a._id}  <- ${by}`)
  }
}

async function deleteInChunks(ids) {
  for (let i = 0; i < ids.length; i += CHUNK) {
    const tx = client.transaction()
    ids.slice(i, i + CHUNK).forEach((id) => tx.delete(id))
    await tx.commit()
  }
}

async function run() {
  if (unknown.length) {
    throw new Error(`Unknown argument: ${unknown.join(' ')}. The only option is --apply.`)
  }

  const {projectId, dataset, token} = client.config()
  console.log(`Project ${projectId}, dataset "${dataset}". Mode: ${APPLY ? 'APPLY (deletes)' : 'dry run'}.`)
  if (APPLY && !token) {
    throw new Error('--apply needs a token: add --with-user-token (after `npx sanity login`).')
  }
  if (!token) {
    console.log('No token: reading as an anonymous visitor, so drafts are not listed.')
  }

  const before = await countCurrent()
  const docs = await fetchLegacyDocs()
  const deletedIds = new Set(docs.map((d) => d._id))
  const planned = splitAssets(await fetchAssets(), deletedIds)
  assertSafe(docs, planned.remove)
  report(docs, planned)
  console.log(`\nCurrent content (never touched): ${JSON.stringify(before)}`)

  if (!APPLY) {
    console.log('\nDry run: nothing was deleted.')
    console.log('To delete: npx sanity exec scripts/cleanup-legacy.js --with-user-token -- --apply')
    return
  }

  if (docs.length) {
    // One transaction, so the retired documents go together or not at all.
    const tx = client.transaction()
    docs.forEach((d) => tx.delete(d._id))
    await tx.commit()
  }
  console.log(`\nDeleted ${docs.length} retired documents.`)

  // Ask again now that the documents are gone: only assets with no referrer
  // at all are removed, whatever the plan above predicted.
  const orphans = (await fetchAssets()).filter((a) => !a.referrers?.length)
  assertSafe([], orphans)
  await deleteInChunks(orphans.map((a) => a._id))
  console.log(`Deleted ${orphans.length} unreferenced assets.`)

  const after = await countCurrent()
  const leftDocs = await fetchLegacyDocs()
  const leftOrphans = (await fetchAssets()).filter((a) => !a.referrers?.length)
  console.log(`\nRetired documents left: ${leftDocs.length}. Unreferenced assets left: ${leftOrphans.length}.`)
  console.log(`Current content after: ${JSON.stringify(after)}`)
  if (JSON.stringify(before) !== JSON.stringify(after)) {
    throw new Error('Current content counts changed during the run. Check the dataset history.')
  }
  if (leftDocs.length || leftOrphans.length) {
    throw new Error('Something was left behind. Run the dry run again to see what.')
  }
}

run().then(() => process.exit(0)).catch((e) => {
  console.error(`\n${e.message || e}`)
  process.exit(1)
})
