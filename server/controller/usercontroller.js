import User from '../models/usermodel.js';
import ApiError from '../utils/apierror.js';
import asynchandler from '../utils/asynchandler.js';
import { deleteOnCloudinary, uploadOnCloudinary } from '../utils/cloudinary.js';

export const update = asynchandler(async (req, res, next) => {
  const { name } = req.body;
  const id = req.user._id;

  const finduser = await User.findById(id);
  if (!finduser) {
    return next(new ApiError("User not found", 404));
  }

  let uploadedfile;

  if (req.file) {
    uploadedfile = await uploadOnCloudinary(req.file.path);

    if (!uploadedfile.url) {
      return next(new ApiError("Error in image uploading", 500));
    }

    if (finduser.image) {
      await deleteOnCloudinary(finduser.image);
    }
  }

  const updateduser = await User.findByIdAndUpdate(
    id,
    {
      name,
      image: uploadedfile?.url || finduser.image,
    },
    { new: true, runValidators: true },
  );

  res.status(200).json({
    // 200 is standard for a successful update
    message: "User Updated Successfully",
    data: { updateduser },
  });
});

export const getme = asynchandler(async (req, res, next) => {
  const id = req.user._id;
  const getuser = await User.findById(id);
  if (!getuser) {
    return next(new ApiError('User not found', 403));
  }
  res.status(201).json({
    message: 'User fetched Successfully',
    data: {
      getuser,
    },
  });
});

export const addfavourite = asynchandler(async (req, res, next) => {
  const id = req.user._id;
  const { _id } = req.body;
  const newuser = await User.findByIdAndUpdate(
    id,
    {
      $addToSet: { favourite: _id },
    },
    { new: true }
  );
  res.status(201).json({
    message: 'favourites updated successfully',
    data: newuser,
  });
});

export const removefavourite = asynchandler(async (req, res, next) => {
  const id = req.user._id;
  const { _id } = req.body;
  const newuser = await User.findByIdAndUpdate(
    id,
    { $pull: { favourite: _id } },
    { new: true }
  );
  res.status(201).json({
    message: 'favourites updated successfully',
    data: newuser,
  });
});

export const getfavourite = asynchandler(async (req, res, next) => {
  const favouriteitem = await User.findById(req.user._id).populate('favourite');
  const allitems = favouriteitem.favourite;

  res.status(201).json({
    message: 'favourite fetched sucessfully',
    data: allitems,
  });
});
