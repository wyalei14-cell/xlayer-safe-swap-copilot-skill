const { tokenSearch } = require("../adapters/onchainosAdapter");

function pickTokenAddress(searchData, symbol) {
  const raw = searchData?.data?.data || searchData?.data?.tokens || searchData?.data?.results || [];
  if (!Array.isArray(raw) || raw.length === 0) return null;

  const exact = raw.find((t) => String(t.symbol || "").toUpperCase() === symbol.toUpperCase());
  const candidate = exact || raw[0];
  return candidate.tokenContractAddress || candidate.address || candidate.contractAddress || null;
}

function resolveTokenAddress(chain, symbolOrAddress) {
  if (/^0x[a-fA-F0-9]{40}$/.test(symbolOrAddress)) return { address: symbolOrAddress, search: null };
  const search = tokenSearch(chain, symbolOrAddress);
  const address = pickTokenAddress(search, symbolOrAddress);
  return { address, search };
}

module.exports = { resolveTokenAddress };
