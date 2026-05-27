// ek standard response format jo humari API responses ko represent karega
class ApiResponse {
    constructor(statusCode, data, message = "Success") {
        this.statusCode = statusCode;
        this.message = message;
        this.data = data;
        this.success = statusCode < 400; // agar status code 400 se kam hai to success true hoga
    }
}

export { ApiResponse };
