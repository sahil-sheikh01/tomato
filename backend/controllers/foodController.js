import { Readable } from "stream";
import { v2 as cloudinary } from 'cloudinary';
import foodModel from "../models/foodModel.js";

// Add Food Item
const addFood = async (req, res) => {
  try {
    const image = req.file;

    if (!image) {
      return res.json({
        success: false,
        message: "Image is required"
      });
    }

    let result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { resource_type: "image" },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      Readable.from(image.buffer).pipe(stream);
    });

    const food = new foodModel({
      name: req.body.name,
      description: req.body.description,
      price: req.body.price,
      category: req.body.category,
      image: result.secure_url,
      imageId: result.public_id
    });

    await food.save();

    res.json({
      success: true,
      message: "Food Added"
    });

  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Error"
    });
  }
};

// Remove Food Item
const removeFood = async (req, res) => {
  try {
    const food = await foodModel.findById(req.body.id);
    await cloudinary.uploader.destroy(food.imageId);

    await foodModel.findByIdAndDelete(req.body.id);
    res.json({
      success: true,
      message: "Food Removed!"
    })
  } catch (error) {
    console.log(error)
    res.json({
      success: false,
      message: "Error"
    })
  }
}

// View Food List
const listFood = async (req, res) => {
  try {
    const foods = await foodModel.find({});

    res.json({
      success: true,
      data: foods
    })
  } catch (error) {
    console.log(error)
    res.json({
      success: false,
      message: "Error"
    })
  }
}

export { addFood, listFood, removeFood }