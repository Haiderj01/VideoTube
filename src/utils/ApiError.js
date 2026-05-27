// ek standard error handling class jo humari API errors ko represent karegi ki uska standard format kya hoga
class ApiError extends Error { // node.js main Error class hoti hai to isilye hum isse extend karte hain
    constructor(statusCode, message = "Something went wrong", errors = [], stack = "") {
        super(message); // Error class ke constructor ko call karte hain jisme message pass karte hain. isse hum apne custom error message ko override kar sakte hain.
        this.statusCode = statusCode;
        this.data = null; // additional data jo hum error response me bhejna chahte hain
        this.message = message; // error message ko set karte hain
        this.success = false; // API response me success flag ko false set karte hain
        this.errors = errors;

        if (stack) {
            this.stack = stack;
        }else{
            Error.captureStackTrace(this, this.constructor); // stack trace ko capture karte hain jisse error ke origin ka pata chal sake
        }
    }
}

export { ApiError };
