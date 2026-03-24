import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { getDocuments, addDocument, updateDocument, deleteDocument } from '../firebase'

export function useFirestore(collectionName, orderField = 'createdAt') {
  const { user } = useAuth()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const docs = await getDocuments(user.uid, collectionName, orderField)
      setData(docs)
    } catch (err) {
      console.error(`Error fetching ${collectionName}:`, err)
    }
    setLoading(false)
  }, [user, collectionName, orderField])

  useEffect(() => {
    refresh()
  }, [refresh])

  const add = useCallback(async (item) => {
    if (!user) return
    const newDoc = await addDocument(user.uid, collectionName, item)
    setData(prev => [newDoc, ...prev])
    return newDoc
  }, [user, collectionName])

  const update = useCallback(async (docId, updates) => {
    if (!user) return
    await updateDocument(user.uid, collectionName, docId, updates)
    setData(prev => prev.map(d => d.id === docId ? { ...d, ...updates, updatedAt: new Date().toISOString() } : d))
  }, [user, collectionName])

  const remove = useCallback(async (docId) => {
    if (!user) return
    await deleteDocument(user.uid, collectionName, docId)
    setData(prev => prev.filter(d => d.id !== docId))
  }, [user, collectionName])

  return { data, loading, add, update, remove, refresh }
}
