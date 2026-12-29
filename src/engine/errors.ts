/** Thrown for a design the catalog does not offer, such as a model that is not built yet. */
export class UnsupportedDesignError extends Error {
  override name = 'UnsupportedDesignError';
}
