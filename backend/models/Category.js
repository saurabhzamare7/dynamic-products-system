const mongoose = require('mongoose');
 const AttributeSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    type:{
        type:String,
        enum:["string","number","boolean"],
        default:"string"
    }
 })

const CategorySchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
        unique:true
    },
    attributes:[AttributeSchema]
})

module.exports = mongoose.model('Category', CategorySchema);