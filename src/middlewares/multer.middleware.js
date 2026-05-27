import multer from "multer";


const storage = multer.diskStorage({
  destination: function (req, file, cb) { // Set the destination for uploaded files, cb to callback hai
    cb(null, "./public/temp") // sari files yahan rakhenge
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname) // Set the filename for uploaded files, file.fieldname is the name of the field in the form and originalname is the original name of the file
  }
})

export const upload = multer({ 
    storage,
})