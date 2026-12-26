import { Routes, Route, useLocation } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import './App.css'
import AuthLayout from './components/auth/layout'
import AuthLogin from './pages/auth/login'
import AuthRegister from './pages/auth/register'

import UserLayout from './components/user-view/layout'
import NotFound from './pages/not-found'
import UserAccount from './pages/user-view/account'
import UserCheckout from './pages/user-view/checkout'
import UserListing from './pages/user-view/listing'
import UserHome from './pages/user-view/home'
import CheckAuth from './components/common/check-auth'
import UnauthPage from './pages/unauth'
import { useDispatch, useSelector } from 'react-redux'
import { useEffect } from 'react'
import { checkAuth } from './store/auth-slice'
import { Skeleton } from './components/ui/skeleton'
import PaypalReturnPage from './pages/user-view/paypal-return'
import PaymentSuccessPage from './pages/user-view/payment-success'
import Search from './pages/user-view/search'
import PaymentCancelPage from './pages/user-view/payment-cancel'

const AdminLayout = lazy(() => import('./components/admin-view/layout'));
const AdminDashboard = lazy(() => import('./pages/admin-view/dashboard'));
const AdminFeatures = lazy(() => import('./pages/admin-view/features'));
const AdminProducts = lazy(() => import('./pages/admin-view/products'));
const AdminOrders = lazy(() => import('./pages/admin-view/orders'));

function App() {

  const { isAuthenticated, user, isLoading } = useSelector(state => state.auth)
  const dispatch = useDispatch();
  const pathname = useLocation();
  const isPublic = ['/shop/home', '/shop/listing'].includes(pathname);

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch])


  if (isLoading && !isPublic) return <Skeleton className="h-[600px] w-[600px]" />
  return (
    <div className='flex flex-col overflow-hidden bg-white'>
      <Suspense fallback={<div className='p-4'>Loading...</div>}>
        <Routes>
          <Route path="/" element={
            <CheckAuth isAuthenticated={isAuthenticated} user={user}>
              <AuthLayout />
            </CheckAuth>
          }>
            <Route path="login" element={<AuthLogin />} />
            <Route path="register" element={<AuthRegister />} />
          </Route>

          <Route path="/admin" element={
            <CheckAuth isAuthenticated={isAuthenticated} user={user}>
              <AdminLayout />
            </CheckAuth>
          }>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="features" element={<AdminFeatures />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
          </Route>

          <Route path="/shop" element={
            <CheckAuth isAuthenticated={isAuthenticated} user={user}>
              <UserLayout />
            </CheckAuth>
          }>
            <Route path="home" element={<UserHome />} />
            <Route path="listing" element={<UserListing />} />
            <Route path="checkout" element={<UserCheckout />} />
            <Route path="account" element={<UserAccount />} />
            <Route path="paypal-return" element={<PaypalReturnPage />} />
            <Route path="payment-success" element={<PaymentSuccessPage />} />
            <Route path="payment-cancel" element={<PaymentCancelPage />} />
            <Route path="search" element={<Search />} />
          </Route>
          <Route path="*" element={<NotFound />} />
          <Route path="/unauth" element={<UnauthPage />} />

        </Routes>
      </Suspense>
    </div>
  )
}

export default App;
