import { User } from "../models/user.model";


const createAdmin = async () => {


    try {


        const email =
            "admin@codecraft.com";


        const password =
            "CodeCraft@2026";



        const exists =
            await User.findOne({
                email
            });



        if (exists) {

            console.log(
                "⚠️ Admin already exists"
            );

            return;

        }




        const admin =
            await User.create({

                fullName:
                    "CodeCraft Administrator",


                email,


                phone:
                    "9999999999",



                password,


                role:
                    "Admin",



                emailVerified: true,


                accountStatus:
                    "active"


            });



        console.log("======================");

        console.log(
            "✅ ADMIN CREATED"
        );


        console.log(
            "EMAIL:",
            admin.email
        );


        console.log(
            "PASSWORD:",
            password
        );


        console.log("======================");



    }

    catch (error) {

        console.log(
            "❌ Admin Seeder Error",
            error
        );


    }



};



export default createAdmin;