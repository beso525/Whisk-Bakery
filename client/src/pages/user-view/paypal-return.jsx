import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { capturePayment } from "@/store/shop/order-slice";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

function PaypalReturnPage() {

  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const paymentId = params.get('paymentId')
  const payerId = params.get('PayerID')

  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (paymentId && payerId) {
      const orderId = JSON.parse(sessionStorage.getItem('currentOrderId'))
      dispatch(capturePayment({ paymentId, payerId, orderId })).then(data => {
        if (data?.payload?.success) {
          navigate('/shop/payment-success', { state: { orderId } });
          sessionStorage.removeItem('currentOrderId')
        } else {
          setFailed(true);
        }
      })
    }
  }, [paymentId, payerId, dispatch, navigate])

  return (
    <Card>
      <CardHeader>
        <CardTitle>{failed ? "Payment failed. Please try again." : "Processing Payment "}</CardTitle>
      </CardHeader>
    </Card>
  )
}

export default PaypalReturnPage;