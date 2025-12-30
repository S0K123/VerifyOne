export const validateOrder = (req,res,next) => {
    const {name,email,amount,phone} = req.body;
    if (!name||!email||!amount||!phone){
        return res.status(400).json({ message: "Missing required fields" });
    }
    next();
}