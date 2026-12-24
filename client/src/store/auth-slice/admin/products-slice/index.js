import api from '@/api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

const initialState = {
  isLoading : false,
  productList: []
}

export const displayFilteredProducts = createAsyncThunk(
  '/products/displayFilteredProducts', 
  async (filterParams, { rejectWithValue }) => {
    try {
      const query = new URLSearchParams({ ...filterParams });
      const result = await api.get(`/api/admin/products/get?${query}`);
      
      // Target the data node directly
      const payload = result.data;

      console.log(payload)
      // Determine exactly where the array is hidden
      let rawProducts = [];
      if (Array.isArray(payload)) {
        rawProducts = payload;
      } else if (payload && Array.isArray(payload.products)) {
        rawProducts = payload.products;
      } else if (payload && Array.isArray(payload.data)) {
        rawProducts = payload.data;
      } else if (payload && typeof payload === 'object') {
        // Fallback: look for any key inside the object that holds an array
        const foundArray = Object.values(payload).find(val => Array.isArray(val));
        if (foundArray) rawProducts = foundArray;
      }

      console.log(rawProducts)

      // If we still can't find an array, fall back to an empty array to prevent app crashes
      const optimizedProducts = rawProducts.map((product) => {
        // Handle variations in schema naming keys
        let imageUrl = product.image || product.imageUrl || product.img; 

        if (imageUrl && typeof imageUrl === 'string' && imageUrl.includes('://cloudinary.com')) {
          // Explicitly updates the string schema
          imageUrl = imageUrl.replace('/upload/', '/upload/f_auto,q_auto/');
        }

        return {
          ...product,
          // Make sure this matches the exact key your frontend UI files read from (e.g., product.image)
          image: imageUrl 
        };
      });
      console.log(optimizedProducts);
      return optimizedProducts;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const addNewProduct = createAsyncThunk('/products/addnewproduct', 
  async (formData) => {
  const result = await api.post(`/api/admin/products/add`, formData, {
    headers : {
      'Content-Type' : 'application/json'
    }
  })
  return result?.data;
})

export const fetchProducts = createAsyncThunk('/products/fetchproducts', 
  async () => {
  const result = await api.get(`/api/admin/products/get`);
  return result?.data;
})

export const editProduct = createAsyncThunk('/products/editproduct', 
  async ({id, formData}) => {
  const result = await api.put(`/api/admin/products/edit/${id}`, formData, {
    headers : {
      'Content-Type' : 'application/json'
    }
  })
  return result?.data;
})

export const deleteProduct = createAsyncThunk('/products/deleteproduct', 
  async ({id}) => {
  const result = await api.delete(`/api/admin/products/delete/${id}`);
  return result?.data;
})

const AdminProductsSlice = createSlice({
  name: 'adminProducts',
  initialState,
  reducers: {},
  extraReducers : (builder) => {
    builder
    .addCase(fetchProducts.pending, (state) => {
      state.isLoading = true
    })
    .addCase(fetchProducts.fulfilled, (state, action) => {
      state.isLoading = false,
      state.productList = action.payload.data
    })
    .addCase(fetchProducts.rejected, (state) => {
      state.isLoading = false,
      state.productList = []
    })
    .addCase(displayFilteredProducts.pending, (state) => {
      state.isLoading = true
    })
    .addCase(displayFilteredProducts.fulfilled, (state, action) => {
      state.isLoading = false,
      state.productList = action.payload.data
    })
    .addCase(displayFilteredProducts.rejected, (state) => {
      state.isLoading = false,
      state.productList = []
    })
  }
})

export default AdminProductsSlice.reducer;