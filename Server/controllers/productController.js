const Product=require('../model/productModel');
const { isObjectIdOrHexString } = require('mongoose');

const CATALOG_PAGE_SIZE = 12;

const createProduct=async(req,res)=>{
    try{
        const {name,description,price,imageUrl,category,stock}=req.body || {};
        if(!name||!description||price==null||price===''||typeof price==='boolean'||!imageUrl){
            return res.status(400).json({message:"Fill all the required details"});
        }
        const newProduct= new Product({
            name,
            description,
            price,
            imageUrl,
            category,
            stock: stock === '' ? undefined : stock,
            addedBy: req.user.id
        });
        await newProduct.save();
        res.status(200).json({
            message:"Product added successfully",
            product:newProduct
        })
    }catch(err){
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        console.error('Product creation failed:', err);
        res.status(500).json({message:"Server error"});
    }

};


const getAllProducts=async(req,res)=>{
    try{
        const products=await Product.find().lean();
        res.status(200).json(products);
    }catch(err){
        console.error('Product query failed:', err);
        res.status(500).json({message:"Server error"});
    }
}


const getCatalog = async (req, res) => {
    const { before } = req.query;
    if (before !== undefined && !isObjectIdOrHexString(before)) {
        return res.status(400).json({ message: 'Invalid catalog cursor' });
    }

    try {
        const filter = before ? { _id: { $lt: before } } : {};
        const results = await Product.find(filter)
            .select('_id name price imageUrl category stock')
            .sort({ _id: -1 })
            .limit(CATALOG_PAGE_SIZE + 1)
            .lean();
        const products = results.slice(0, CATALOG_PAGE_SIZE);
        const nextCursor = results.length > CATALOG_PAGE_SIZE
            ? products.at(-1)._id
            : null;

        if (before === undefined) {
            res.set('Vercel-CDN-Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
        }
        res.json({ products, nextCursor });
    } catch (error) {
        console.error('Catalog query failed:', error);
        res.status(500).json({ message: 'Failed to load products' });
    }
};

module.exports={createProduct,getAllProducts,getCatalog};
