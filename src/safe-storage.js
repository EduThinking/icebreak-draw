// 브라우저 저장소가 막힌 환경(미리보기 등)에서도 오류 없이 동작하도록 감싼 도우미
export const local = wrap(() => window.localStorage);
export const session = wrap(() => window.sessionStorage);

function wrap(getStore) {
  return {
    get(key) { try { return getStore().getItem(key); } catch { return null; } },
    set(key, value) { try { getStore().setItem(key, value); return true; } catch { return false; } },
    remove(key) { try { getStore().removeItem(key); } catch {} },
  };
}
