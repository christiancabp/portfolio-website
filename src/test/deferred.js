// A promise settled by the test, to hold a request "in flight" for as long as
// an assertion needs.
export function deferred() {
  let resolve
  let reject
  const promise = new Promise((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}
