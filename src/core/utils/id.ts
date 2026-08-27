let counter = 0;

/** Collision-resistant enough for client-generated ids (offline queue, toasts). */
export const createId = (prefix = 'id'): string => {
  counter = (counter + 1) % Number.MAX_SAFE_INTEGER;
  return `${prefix}_${Date.now().toString(36)}_${counter.toString(36)}`;
};
