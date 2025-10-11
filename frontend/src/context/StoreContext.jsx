import { createContext, useEffect, useState } from "react";
import axios from "axios";

export const StoreContext = createContext(null);

const StoreContextProvider = (props) => {
  const [cartItems, setCartItems] = useState({});
  const [food_list, setFoodList] = useState([]);
  const [token, setToken] = useState("");
  const [query, setQuery] = useState(""); // 🔥 for search filter

  const url = "https://food-del-backend-bter.onrender.com"; // backend URL

  // --------------------------
  // Fetch food list from backend
  // --------------------------
  const fetchFoodList = async () => {
    try {
      const response = await axios.get(`${url}/api/food/list`);
      // ✅ Some APIs return {data: {data: []}}, some just {data: []}
      setFoodList(response.data.data || response.data || []);
    } catch (err) {
      console.error("Fetch food list error:", err);
    }
  };

  // --------------------------
  // Load cart data from backend
  // --------------------------
  const loadCartData = async (token) => {
    try {
      const response = await axios.post(
        `${url}/api/cart/get`,
        {},
        { headers: { token } }
      );
      setCartItems(response.data.cartData || {});
    } catch (err) {
      console.error("Load cart error:", err);
    }
  };

  // --------------------------
  // Add item to cart
  // --------------------------
  const addToCart = async (itemId) => {
    try {
      // Optimistic update
      setCartItems((prev) => ({
        ...prev,
        [itemId]: (prev[itemId] || 0) + 1,
      }));

      if (token) {
        const response = await axios.post(
          `${url}/api/cart/add`,
          { itemId },
          { headers: { token } }
        );
        if (response.data.success) {
          setCartItems(response.data.cartData || {});
        }
      }
    } catch (err) {
      console.error("Add to cart error:", err);
    }
  };

  // --------------------------
  // Remove item from cart
  // --------------------------
  const removeFromCart = async (itemId) => {
    try {
      setCartItems((prev) => {
        const currentQty = prev[itemId] || 0;
        if (currentQty <= 1) {
          const newCart = { ...prev };
          delete newCart[itemId];
          return newCart;
        } else {
          return { ...prev, [itemId]: currentQty - 1 };
        }
      });

      if (token) {
        const response = await axios.post(
          `${url}/api/cart/remove`,
          { itemId },
          { headers: { token } }
        );
        if (response.data.success) {
          setCartItems(response.data.cartData || {});
        }
      }
    } catch (err) {
      console.error("Remove from cart error:", err);
    }
  };

  // --------------------------
  // Calculate total cart amount
  // --------------------------
  const getTotalCartAmount = () => {
    let total = 0;
    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        const itemInfo = food_list.find((f) => f._id === item);
        if (itemInfo) total += itemInfo.price * cartItems[item];
      }
    }
    return total;
  };

  // --------------------------
  // Initial load
  // --------------------------
  useEffect(() => {
    const loadData = async () => {
      await fetchFoodList();
      const storedToken = localStorage.getItem("token");
      if (storedToken) {
        setToken(storedToken);
        await loadCartData(storedToken);
      }
    };
    loadData();
  }, []);

  // --------------------------
  // Context value
  // --------------------------
  const contextValue = {
    food_list,
    cartItems,
    addToCart,
    removeFromCart,
    getTotalCartAmount,
    url,
    token,
    setToken,
    query,     // 🔥 search query
    setQuery,  // 🔥 update search query
  };

  return (
    <StoreContext.Provider value={contextValue}>
      {props.children}
    </StoreContext.Provider>
  );
};

export default StoreContextProvider;

