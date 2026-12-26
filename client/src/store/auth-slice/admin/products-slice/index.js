import api from '@/api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

const initialState = {
  isLoading: false,
  productList: []
}

export const displayFilteredProducts = createAsyncThunk(
  '/products/displayFilteredProducts',
  async (filterParams, { rejectWithValue }) => {
    try {
      const query = new URLSearchParams({ ...filterParams });
      const result = await api.get(`/api/admin/products/get?${query}`);

      const payload = result.data;

      console.log(payload)
      let rawProducts = [];
      if (Array.isArray(payload)) {
        rawProducts = payload;
      } else if (payload && Array.isArray(payload.products)) {
        rawProducts = payload.products;
      } else if (payload && Array.isArray(payload.data)) {
        rawProducts = payload.data;
      } else if (payload && typeof payload === 'object') {
        const foundArray = Object.values(payload).find(val => Array.isArray(val));
        if (foundArray) rawProducts = foundArray;
      }

      console.log(rawProducts)

      const optimizedProducts = rawProducts.map((product) => {
        let imageUrl = product.image || product.imageUrl || product.img;

        if (imageUrl && typeof imageUrl === 'string' && imageUrl.includes('://cloudinary.com')) {
          // Explicitly updates the string schema
          imageUrl = imageUrl.replace('/upload/', '/upload/f_auto,q_auto/');
        }

        return {
          ...product,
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
      headers: {
        'Content-Type': 'application/json'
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
  async ({ id, formData }) => {
    const result = await api.put(`/api/admin/products/edit/${id}`, formData, {
      headers: {
        'Content-Type': 'application/json'
      }
    })
    return result?.data;
  })

export const deleteProduct = createAsyncThunk('/products/deleteproduct',
  async ({ id }) => {
    const result = await api.delete(`/api/admin/products/delete/${id}`);
    return result?.data;
  })

const AdminProductsSlice = createSlice({
  name: 'adminProducts',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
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