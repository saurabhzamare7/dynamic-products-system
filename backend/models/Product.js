const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    category:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Category',
        required:true
    },
    name:{
        type:String,
        required:true
    },
    attributes:{
        type:Map,
        of:String
    },
    highlights:String,
    description:String,
    specifications:String,
    price: {
        type: Number,
        min: 0
    },
    imageUrl: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
})

// Create text index for search functionality
ProductSchema.index({
    name: 'text',
    description: 'text',
    highlights: 'text',
    specifications: 'text'
});

module.exports = mongoose.model('Product', ProductSchema);