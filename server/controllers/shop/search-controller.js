const Product = require('../../models/Product')
const searchProducts = async (req, res) => {
  try {

    const { keyword } = req.params;

    if (!keyword || typeof keyword !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Not found'
      })
    }

    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regEx = new RegExp(escaped, "i");

    const createSearchQuery = {
      $or: [
        { title: regEx },
        { description: regEx },
        { category: regEx },
      ]
    }

    const searchResults = await Product.find(createSearchQuery);

    res.status(200).json({
      success: true,
      data: searchResults
    })
  } catch (err) {
    (err);
    res.status(500).json({
      success: false,
      message: 'Error'
    })
  }
}

module.exports = { searchProducts }