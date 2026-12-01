import { getPageNumber } from './url';

describe('getPageNumber', () => {
  it.each([
    ['page=3', 3],
    ['page=0', 1],
    ['page=-2', 1],
    ['page=invalid', 1],
    ['', 1],
  ])('%s resolves to page %i', (query, expectedPage) => {
    expect(getPageNumber(new URLSearchParams(query))).toBe(expectedPage);
  });
});
