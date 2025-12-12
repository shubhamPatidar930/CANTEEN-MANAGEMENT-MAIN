import { useState, useEffect } from "react";
import { ref, onValue, update, get } from "firebase/database";
import { database } from "../firebase";

const useProducts = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const productsRef = ref(database, "products");

    // Realtime subscription with error handler and unsubscribe
    const unsubscribe = onValue(
      productsRef,
      (snapshot) => {
        const data = snapshot.val();
        console.debug("useProducts - snapshot.val():", data);
        const productList = data
          ? Object.keys(data).map((key) => ({ id: key, ...data[key] }))
          : [];
        setProducts(productList);
      },
      (error) => {
        // Provide clearer guidance when permission is denied
        try {
          console.error("useProducts - onValue error:", error);
          const code = error && (error.code || error.code_ || error.errorInfo?.code);
          if (code === "permission-denied" || (error && /permission/i.test(error.message || ""))) {
            console.error("useProducts - Permission denied when reading /products. This usually means your Realtime Database rules block unauthenticated reads.");
            console.info("Quick test: in Firebase Console > Realtime Database > Rules, temporarily set:\n{ \n  \"rules\": {\n    \".read\": true,\n    \".write\": false\n  }\n}\nThen refresh the app to see if products load.");
          }
        } catch (e) {
          console.error("useProducts - error handling failed:", e);
        }
      }
    );

    // Fallback: try a one-time get to help debugging if realtime fails
    get(productsRef)
      .then((snapshot) => {
        if (!snapshot.exists()) {
          console.info("useProducts - get() found no products");
        } else {
          console.debug("useProducts - get() data:", snapshot.val());
        }
      })
      .catch((err) => console.error("useProducts - get() error:", err));

    return () => typeof unsubscribe === "function" && unsubscribe();
  }, []);

  const updateProductQuantity = (id, newQuantity) => {
    const productRef = ref(database, `products/${id}`);
    update(productRef, { quantity: newQuantity })
      .then(() => {
        // console.log("Product quantity updated successfully.");
      })
      .catch((error) => {
        console.error("Error updating product quantity:", error);
      });
  };

  return {
    products,
    updateProductQuantity,
  };
};

export default useProducts;
