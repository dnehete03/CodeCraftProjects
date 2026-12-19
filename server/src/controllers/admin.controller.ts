import {
  Request,
  Response
}
  from "express";


import { User }
  from "../models/user.model";


import { AuthService }
  from "../services/auth.service";





export const adminLogin =
  async (
    req: Request,
    res: Response
  ) => {


    try {


      const {
        email,
        password
      } = req.body;



      console.log(
        "ADMIN LOGIN:",
        email
      );



      const user =
        await User.findOne({
          email
        })
          .select("+password");



      if (!user) {

        return res.status(401)
          .json({

            success: false,

            message:
              "Admin account not found"

          });


      }





      if (
        user.role !== "Admin" &&
        user.role !== "Super Admin" &&
        user.role !== "Manager" &&
        user.role !== "Editor" &&
        user.role !== "Support"
      ) {


        return res.status(403)
          .json({

            success: false,

            message:
              "This account is not an Admin account. Please use the Student Login page."

          });


      }




      const isMatch =
        await user.comparePassword(
          password
        );



      console.log(
        "PASSWORD MATCH:",
        isMatch
      );



      if (!isMatch) {


        return res.status(401)
          .json({

            success: false,

            message:
              "Invalid admin password"

          });


      }




      const {
        accessToken,
        refreshToken
      }
        =
        AuthService.generateTokens(
          user._id.toString()
        );




      user.refreshToken =
        refreshToken;


      await user.save();




      AuthService.setCookies(
        res,
        accessToken,
        refreshToken
      );





      return res.status(200)
        .json({

          success: true,

          message:
            "Admin Login Successful",


          user: {


            id: user._id,


            fullName: user.fullName,


            email: user.email,


            role: user.role,


            avatar: user.avatar


          }



        });




    }
    catch (error: any) {


      console.log(
        "ADMIN LOGIN ERROR:",
        error
      );


      return res.status(500)
        .json({

          success: false,

          message: error.message

        });


    }


  };






export const adminLogout =
  async (
    req: Request,
    res: Response
  ) => {


    try {


      res.clearCookie(
        "accessToken"
      );


      res.clearCookie(
        "refreshToken"
      );



      return res.json({

        success: true,

        message:
          "Logout successful"

      });



    }
    catch (error: any) {

      return res.status(500)
        .json({

          message: error.message

        });


    }


  };





export const getAdminProfile =
  async (
    req: Request,
    res: Response
  ) => {


    try {


      const user =
        (req as any).user;



      return res.json({

        success: true,

        user

      });



    }
    catch (error: any) {

      return res.status(500)
        .json({

          message: error.message

        });


    }



  };