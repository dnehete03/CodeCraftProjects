import { User } from "../models/user.model";

const createAdmin = async () => {

    try {

        const adminEmail = "admin@codecraft.com";

        const existingAdmin = await User.findOne({
            email: adminEmail
        });


        if (existingAdmin) {
            console.log("⚠️ Admin already exists");
            return;
        }


        await User.create({

            fullName: "CodeCraft Administrator",

            email: adminEmail,

            phone: "9999999999",

            password: "CodeCraft@2026",

            role: "Admin",

            emailVerified: true,

            accountStatus: "active"

        });


        console.log("✅ Admin Created");

        console.log("Email:", adminEmail);

        console.log("Password: CodeCraft@2026");


    }

    catch (error) {

        console.log(error);

    }

}


export default createAdmin;