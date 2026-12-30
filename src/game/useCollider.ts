import { useEffect } from 'react';
import { removeCollider, setCollider, type Box } from './collision';

/** يسجّل صندوق تصادم ثابتاً ما دام المكوّن موجوداً. */
export function useCollider(id: string, box: Box): void {
  useEffect(() => {
    setCollider(id, box);
    return () => removeCollider(id);
  }, [id, box.minX, box.maxX, box.minZ, box.maxZ]);
}
