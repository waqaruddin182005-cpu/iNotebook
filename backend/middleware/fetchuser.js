
var jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET } = require('../config');

const fetchuser = async (req, res, next) => {
  const token = req.header('authToken');

  if (!token) {
    return res.status(401).send({
      error: "Please authenticate using a valid token"
    });
  }

  let data;
  try {
    data = jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return res.status(401).send({
      error: "Please authenticate using a valid token"
    });
  }

  const userExists = await User.exists({ _id: data.user.id });
  if (!userExists) {
    return res.status(401).send({
      error: "Please authenticate using a valid token"
    });
  }

  req.user = data.user;
  return next();
};

module.exports = fetchuser;
