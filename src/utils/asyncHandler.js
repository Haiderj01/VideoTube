const asyncHandler = (requestHandler) => {
    return (req, res, next) => {
        Promise.resolve(requestHandler(req, res, next)).catch((err) => next(err));
    };
}; // ye promise vala format hai



export { asyncHandler }



// const asyncHandler = () => {}
// const asyncHandler = (func) => () => {}
// const asyncHandler = (func) => async () => {}

// const asyncHandler = (fn) => async (req, res, next) => { // wrapper function jo hum har jagha use kar sakte hain. ye try catch ka format tha.
//     try {
//         await fn(req, res, next);
//     } catch (error) {
//         res.status(error.code || 500).json({ 
//             success: false,
//             message: error.message 
//          });
//     }
// };
