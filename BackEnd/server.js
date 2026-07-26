import 'dotenv/config'
import Razorpay from 'razorpay'


var  instance=new Razorpay({
    key_id:process.env.RAZORPAY_API_KEY,
    key_secret:process.env.RAZORPAY_API_SECRET
})

console.log(process.env.RAZORPAY_API_KEY,process.env.RAZORPAY_API_SECRET)
console.log("Insatnce obj",instance.orders)

export default instance