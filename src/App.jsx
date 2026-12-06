import { useState, useEffect } from 'react'
import './App.css'

const API_URL =
  "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false";
function App() {
  const [coins, setCoins] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [marketOrder, setMarketOrder] = useState("desc");
  const [changeOrder, setChangeOrder] = useState("desc");

  const fetchCoins = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch cryptocurrency data");
      }

      const data = await response.json();
      console.log(data);
      setCoins(data);
    }
    catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  const fetchCoinsWithThen = () => {
    setLoading(true);
    setError("");
    fetch(API_URL)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch cryptocurrency data");
        }
        return response.json();
      })
      .then((data) => {
        setCoins(data);
        setLoading(false);
      })
      .catch((error) => {
        setError(error.message);
      }).finally(() => {
        setLoading(false);
      })
  }

  useEffect(() => {
    fetchCoins();
  }, [])

  const filteredCoins = coins.filter((coin) => {
    return (coin.name.toLowerCase().includes(search.toLowerCase()) || coin.symbol.toLowerCase().includes(search.toLowerCase()))
  });

  const sortByMarketCap = () => {
    const newOrder = marketOrder === "desc" ? "asc" : "desc";

    setMarketOrder(newOrder);

    setCoins((prevCoins) =>
      [...prevCoins].sort((a, b) =>
        newOrder === "asc"
          ? a.market_cap - b.market_cap
          : b.market_cap - a.market_cap
      )
    );
  }

  const sortByPercentage = () => {
    const newOrder = changeOrder === "desc" ? "asc" : "desc";

    setChangeOrder(newOrder);

    setCoins((prevCoins) =>
      [...prevCoins].sort((a, b) =>
        newOrder === "asc"
          ? a.price_change_percentage_24h -
          b.price_change_percentage_24h
          : b.price_change_percentage_24h -
          a.price_change_percentage_24h
      )
    );
  }

  const formatNumber = (number) => {
    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 2,
    }).format(number ?? 0);
  };
  return (
    <div className="app">
      <div className="dashboard">
        <div className="controls">
          <input type="text" placeholder="Search by name or symbol" value={search} onChange={(e) => { setSearch(e.target.value) }} />
          <button onClick={sortByMarketCap}>Sort by Mkt Cap ({marketOrder})</button>
          <button onClick={sortByPercentage}>Sort by Percentage ({changeOrder})</button>

        </div>
        {loading && <p className="message">Loading...</p>}

        {error && (
          <div className="message error">
            {error}
            <button onClick={fetchCoinsWithThen}>
              Retry using .then()
            </button>
          </div>
        )}


        {!loading && !error && (
          <div className="table-container">
            <table>
              <tbody>
                {filteredCoins.map((coin) => (
                  <tr key={coin.id}>
                    <td className="coin-name">
                      <img src={coin.image} alt={coin.name} />
                      <span>{coin.name}</span>
                    </td>

                    <td className="symbol">
                      {coin.symbol.toUpperCase()}
                    </td>

                    <td>
                      ${formatNumber(coin.current_price)}
                    </td>

                    <td>
                      ${formatNumber(coin.total_volume)}
                    </td>

                    <td
                      className={
                        coin.price_change_percentage_24h >= 0
                          ? "positive"
                          : "negative"
                      }
                    >
                      {coin.price_change_percentage_24h?.toFixed(2)}%
                    </td>

                    <td>
                      Mkt Cap : ${formatNumber(coin.market_cap)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredCoins.length === 0 && (
              <p className="message">No cryptocurrencies found.</p>
            )}
          </div>
        )}

      </div>
    </div>
  )
}


export default App
