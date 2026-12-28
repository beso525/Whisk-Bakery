import { Fragment, useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Dialog } from "../ui/dialog";
import { Table, TableRow, TableHead, TableHeader, TableBody, TableCell } from "../ui/table";
import UserOrderDetailsView from "./order-details";
import { useDispatch, useSelector } from "react-redux";
import { getAllOrdersByUserId } from "@/store/shop/order-slice";
import { Badge } from "../ui/badge";

function UserOrders() {

  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth)
  const { orderList } = useSelector(state => state.shopOrder)
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    dispatch(getAllOrdersByUserId())
  }, [dispatch, user])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Order History</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Order Date</TableHead>
              <TableHead>Order Status</TableHead>
              <TableHead>Order Price</TableHead>
              <TableHead><span className="sr-only">Details</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {
              orderList && orderList.length > 0 ?
                orderList.map(orderItem => (
                  <Fragment key={orderItem._id}>
                    <TableRow className="text-[18px] text-left">
                      <TableCell>{orderItem._id}</TableCell>
                      <TableCell>{orderItem?.orderDate.split('T')[0]}</TableCell>
                      <TableCell>
                        <Badge
                          className={`py-1 px-3 tracking-wider
                          ${orderItem?.orderStatus ==
                              "confirmed" ? "bg-green-500"
                              : orderItem?.orderStatus ==
                                "rejected" ? "bg-red-500" :
                                "bg-black"}`
                          }>
                          {orderItem?.orderStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>${orderItem?.totalAmount}</TableCell>
                      <TableCell>
                        <Button onClick={() => setSelectedOrder(orderItem)}>
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  </Fragment>
                )) :
                <TableRow>
                  <TableCell colSpan={4}>No orders yet!</TableCell>
                </TableRow>
            }

          </TableBody>
        </Table>
        <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
          {selectedOrder && <UserOrderDetailsView orderDetails={selectedOrder} />}
        </Dialog>
      </CardContent>
    </Card >
  )
}

export default UserOrders;