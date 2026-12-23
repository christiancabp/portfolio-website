import {defineType, defineField} from 'sanity'

export default defineType({
  name: 'work',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'position',
      type: 'number',
      description: 'Order on the site: 1 shows first (P/01). Projects without one go last.',
      validation: (r) => r.integer().min(1),
    }),
    defineField({
      name: 'featured',
      type: 'boolean',
      description:
        'On: a main project. Off: a secondary one (an early experiment or course exercise) that the site gives less weight. Left unset, the site treats the project as featured.',
      initialValue: true,
    }),
    defineField({
      name: 'status',
      type: 'string',
      description:
        'Optional short label shown as a small badge on the card, such as "In development". A project with a status links to its site in a new tab instead of opening the live preview. Leave empty for finished work.',
    }),
    defineField({name: 'description', type: 'text', rows: 3}),
    defineField({name: 'image', type: 'image', options: {hotspot: true}}),
    // A same-site path like "/charli" makes the card link to a case-study page
    // (for private work) instead of opening the live-preview modal.
    defineField({
      name: 'projectLink',
      title: 'Live link',
      type: 'url',
      description: 'A deployed site (https://…) or a case-study path on this site (/charli/).',
      validation: (rule) => rule.uri({allowRelative: true, scheme: ['http', 'https']}),
    }),
    defineField({name: 'codeLink', title: 'Code link', type: 'url'}),
    defineField({name: 'tags', type: 'array', of: [{type: 'string'}], options: {layout: 'tags'}}),
  ],
  preview: {select: {title: 'title', media: 'image'}},
})
