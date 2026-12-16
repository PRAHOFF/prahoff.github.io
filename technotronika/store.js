const namespace = 'prahoff.technotronika.demo.v1:';
export async function openStore(id, seed) {
  const key = namespace + id;
  const read = () => { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; };
  let version = 0;
  const saved = read();
  if (saved) version = saved.version;
  const store = {
    data: saved ? saved.data : seed(),
    async save(next) {
      const snapshot = structuredClone(next), latest = read();
      if ((latest?.version ?? 0) !== version) {
        store.data = latest?.data ?? seed();
        throw Error('Данные изменились в другой вкладке. Обновите страницу.');
      }
      localStorage.setItem(key, JSON.stringify({ version: version + 1, data: snapshot }));
      version += 1;
      store.data = snapshot;
    },
  };
  if (!saved) await store.save(store.data);
  return store;
}
