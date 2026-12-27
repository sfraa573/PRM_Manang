import { useEffect, useState } from 'react'
import { fetchCollection, fetchItem } from '../api.js'

export function usePublicCollection(resource) {
  const [state, setState] = useState({ items: [], loading: true, error: '' })

  useEffect(() => {
    let active = true
    // Clear results from the previous resource before starting this request.
    // oxlint-disable-next-line react/set-state-in-effect
    setState({ items: [], loading: true, error: '' })

    fetchCollection(resource)
      .then((items) => {
        if (active) setState({ items, loading: false, error: '' })
      })
      .catch((error) => {
        if (active) {
          setState({
            items: [],
            loading: false,
            error: error.message || 'Tidak dapat memuat informasi.',
          })
        }
      })

    return () => {
      active = false
    }
  }, [resource])

  return state
}

export function useMajelis() {
  return usePublicCollection('majelis')
}

export function usePublicItem(resource, id) {
  const [state, setState] = useState({ item: null, loading: true, error: '' })

  useEffect(() => {
    let active = true
    // Clear the previous item before loading the new resource/id pair.
    // oxlint-disable-next-line react/set-state-in-effect
    setState({ item: null, loading: true, error: '' })

    fetchItem(resource, id)
      .then((item) => {
        if (active) setState({ item, loading: false, error: '' })
      })
      .catch((error) => {
        if (active) {
          setState({
            item: null,
            loading: false,
            error: error.message || 'Tidak dapat memuat informasi.',
          })
        }
      })

    return () => {
      active = false
    }
  }, [resource, id])

  return state
}
