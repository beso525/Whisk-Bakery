const paypal = require('../../helpers/paypal')
const Order = require('../../models/Order')
const Cart = require('../../models/Cart')
const Product = require('../../models/Product')

const createOrder = async (req, res) => {
  try {
    const {
      cartId,
      cartItems,
      addressInfo,
      orderStatus,
      paymentMethod,
      paymentStatus,
      totalAmount,
      orderDate,
      updateOrderDate,
      payerId
    } = req.body;

    const userId = req.user.id;

    const isProduction = process.env.NODE_ENV === 'production';
    const frontEndUrl = isProduction ? "https://whiskbasel.vercel.app" : "http://localhost:5173"

    let subtotal = 0;
    const orderItems = [];
    const validatedItems = [];

    for (const item of cartItems) {
      const dbProduct = await Product.findById(item.productId);

      if (!dbProduct) {
        return res.status(404).json({
          success: false,
          message: `Product ${item.title} not found`
        })
      }

      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > dbProduct.totalStock) {
        return res.status(400).json({
          success: false,
          message: `Not enough stock for ${dbProduct.title}`
        })
      }

      const officialPrice = dbProduct.salePrice > 0 ? dbProduct.salePrice : dbProduct.price;

      subtotal += Number(officialPrice) * Number(item.quantity);

      orderItems.push({
        productId: dbProduct._id.toString(),
        title: dbProduct.title,
        image: dbProduct.image,
        price: dbProduct.price,
        salePrice: dbProduct.salePrice,
        quantity
      })

      validatedItems.push({
        name: dbProduct.title,
        sku: dbProduct._id.toString(),
        price: Number(officialPrice).toFixed(2),
        currency: "CAD",
        quantity: item.quantity
      })
    }

    const finalTotal = subtotal.toFixed(2);

    const create_payment_json = {
      intent: 'sale',
      payer: {
        payment_method: 'paypal'
      },
      redirect_urls: {
        return_url: `${frontEndUrl}/shop/paypal-return`,
        cancel_url: `${frontEndUrl}/shop/payment-cancel`,
      },
      transactions: [
        {
          item_list: { items: validatedItems },
          amount: {
            currency: 'CAD',
            total: finalTotal
          },
          description: 'Whisk Store Purchase'
        }
      ]
    }

    paypal.payment.create(create_payment_json, async (error, paymentInfo) => {
      if (error) {
        console.error("paypal create error:", error.response || error.message);
        console.log("Id: ", !!process.env.PAYPAL_CLIENT_ID, "secret: ", !!process.env.PAYPAL_CLIENT_SECRET);
        return res.status(500).json({
          success: false,
          message: "Error creating payment"
        })
      } else {
        const newOrder = new Order({
          userId,
          cartId,
          cartItems: orderItems,
          addressInfo,
          orderStatus,
          paymentMethod,
          paymentStatus,
          totalAmount: finalTotal,
          orderDate,
          updateOrderDate,
          paymentId: paymentInfo.id,
          payerId
        })

        await newOrder.save();

        const approvalURL = paymentInfo.links.find(
          (link) => link.rel === 'approval_url').href;
        res.status(201).json({
          success: true,
          approvalURL,
          orderId: newOrder._id
        })
      }
    })
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error occured!"
    })
  }
}

const capturePayment = async (req, res) => {
  try {

    const { paymentId, payerId, orderId } = req.body

    let order = await Order.findById(orderId)

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      })
    }

    if (String(order.userId) !== req.user.id || order.paymentId !== paymentId) {
      return res.status(403).json({
        success: false,
        message: "Not allowed"
      })
    }

    if (order.paymentStatus === "paid") {
      return res.status(400).json({
        success: false,
        message: "Already paid"
      })
    }

    await new Promise((resolve, reject) => {
      paypal.payment.execute(paymentId, { payer_id: payerId }, (err, payment) =>
        err ? reject(err) : resolve(payment))
    })

    order.paymentStatus = 'paid';
    order.orderStatus = 'confirmed';
    order.paymentId = paymentId;
    order.payerId = payerId;

    for (let item of order.cartItems) {
      let product = await Product.findById(item.productId)

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Out of stock ${product.title}`
        })
      }

      product.totalStock -= item.quantity;

      await product.save();
    }

    const getCartId = order.cartId;
    await Cart.findByIdAndDelete(getCartId)
    await order.save();

    res.status(200).json({
      success: true,
      message: 'Order confirmed'
    })

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error occured!"
    })
  }
}

const getAllOrdersByUsers = async (req, res) => {
  try {
    const userId = req.user.id;

    const orders = await Order.find({ userId })

    if (!orders.length) {
      return res.status(404).json({
        success: false,
        message: 'No orders found'
      })
    }

    res.status(200).json({
      success: true,
      data: orders
    })
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error occured!"
    })
  }
}

const getAllOrdersByDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const orders = await Order.findById(id)

    if (!orders || orders.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      })
    }

    res.status(200).json({
      success: true,
      data: orders
    })
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error occured!"
    })
  }
}

module.exports = { createOrder, capturePayment, getAllOrdersByDetails, getAllOrdersByUsers }