import { useCallback, useEffect, useState } from 'react'

async function requestData(path, options) {
  const res = await fetch(path, options)
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new Error(body?.error?.message ?? `HTTP ${res.status}`)
  if (!body || !Object.hasOwn(body, 'data')) throw new Error('Respons server tidak bisa dibaca.')
  return body.data
}

export function getData(path, signal) {
  return requestData(path, { signal })
}

export function kirimData(path, body) {
  const form = body instanceof FormData
  return requestData(path, {
    method: 'POST',
    headers: form ? undefined : { 'Content-Type': 'application/json' },
    body: form ? body : JSON.stringify(body),
  })
}

export function useData(path) {
  const [state, setState] = useState({ path: null, data: null, error: null, loading: false })
  const [ulangKe, setUlangKe] = useState(0)

  useEffect(() => {
    if (!path) return
    const kontrol = new AbortController()
    setState({ path, data: null, error: null, loading: true })

    getData(path, kontrol.signal)
      .then((data) => {
        if (!kontrol.signal.aborted) setState({ path, data, error: null, loading: false })
      })
      .catch((error) => {
        if (!kontrol.signal.aborted) setState({ path, data: null, error, loading: false })
      })

    return () => kontrol.abort()
  }, [path, ulangKe])

  const ulang = useCallback(() => setUlangKe((n) => n + 1), [])

  if (state.path !== path) return { data: null, error: null, loading: Boolean(path), ulang }
  return { ...state, ulang }
}
