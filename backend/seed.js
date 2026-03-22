const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Category = require('./models/Category');

connectDB();

const seedCategories = async () => {
    try {
        await Category.deleteMany();
        const categories = [
            {
                name:"Mobile",
                attributes:[
                    {name:"Brand",type:"string"},
                    {name:"Model",type:"string"},
                    {name:"RAM",type:"string"},
                    {name:"Storage",type:"string"},
                    {name:"Battery",type:"string"},
                ]
            },
            {
                name:"Bangles",
                attributes:[
                    {name:"Material",type:"string"},    
                    {name:"Size",type:"string"},
                    {name:"Color",type:"string"},
                ]
            }
        ];
        await Category.insertMany(categories);
        console.log('Categories seeded');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedCategories();