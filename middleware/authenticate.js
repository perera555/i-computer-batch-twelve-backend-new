import jwt from "jsonwebtoken";

export default function authenticateUser(req, res, next) {
  const header = req.header("Authorization");
  if(header != null) {

const token = header.replace("Bearer ", "");
  console.log(token);

  jwt.verify(token, process.env.jwt_key, (err, decoded) => {
    if(decoded == null){
      res.status(401).json({ message: "Unauthorized" });
    }else{
      req.user = decoded;
      next();
    }
  }
);

  }else{
    next();

  }
}
