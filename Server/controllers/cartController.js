const Cart=require('../model/cartModel');
const Product=require('../model/productModel');
const { isObjectIdOrHexString } = require('mongoose');

const addCart=async(req,res)=>{
    try{
        const {productId, quantity}=req.body || {};
        if (!isObjectIdOrHexString(productId) || !Number.isSafeInteger(quantity) || quantity < 1) {
            return res.status(400).json({ message: 'Provide a product ID and a positive integer quantity' });
        }
        const product = await Product.findById(productId, 'stock');
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        const userId=req.user.id;

        let cart=await Cart.findOne({user:userId});
        const inCart = cart?.items.find(p=>p.productId==productId)?.quantity || 0;
        if (inCart + quantity > product.stock) {
            return res.status(409).json({ message: product.stock === 0 ? 'This product is out of stock.' : `Only ${product.stock} in stock${inCart ? `, and ${inCart} already in your cart` : ''}.` });
        }

        if(cart){
            const itemIndex=cart.items.findIndex(p=>p.productId==productId);
            if(itemIndex>-1){
                cart.items[itemIndex].quantity+=quantity;

            }
            else{
                cart.items.push({productId,quantity});
            }
            await cart.save();
        }
        else {
            cart=new Cart({
                user:userId,
                items:[{productId,quantity}]
            });
            await cart.save();
        }
        res.status(200).json({message:"Cart updated"});
    }catch(err){
        if (err.name === 'VersionError' || err.code === 11000) {
            return res.status(409).json({ message: 'Cart changed. Try again.' });
        }
        console.error('Could not add to cart:', err);
        res.status(500).json({message:"Server error"});
    }
};

const getCart=async(req,res)=>{
    try{
        const userId=req.user.id;

        if (req.query.summary === '1') {
            const cart = await Cart.findOne({ user: userId }).select('items.quantity -_id').lean();
            const cartCount = (cart?.items || []).reduce((total, item) => total + item.quantity, 0);
            return res.json({ cartCount });
        }

        const cart=await Cart.findOne({user:userId}).populate('items.productId').lean();
        if (!cart) {
            return res.status(200).json({ items: [] }); // Agar cart nahi hai, khali list bhejo
        }
        res.status(200).json(cart);
    }
    catch (error) {
        console.error('Could not load cart:', error);
        res.status(500).json({ message: "Server error" });
    }
}


const removeFromCart=async(req,res)=>{
    try{
        const userId=req.user.id;
        const {productId}=req.params;
        if (!isObjectIdOrHexString(productId)) {
            return res.status(400).json({ message: 'Invalid product ID' });
        }
        let cart=await Cart.findOne({user:userId});
        if(!cart) return res.status(400).json({message:"Cart not found"});

        cart.items=cart.items.filter(item=>item.productId!=productId);
        await cart.save();
        res.status(200).json({message:"item removed",cart});
    }
    catch(err){
        if (err.name === 'VersionError') {
            return res.status(409).json({ message: 'Cart changed. Try again.' });
        }
        console.error('Could not remove from cart:', err);
        res.status(500).json({message:"Server error"});
    }
};


module.exports={addCart,getCart,removeFromCart};
