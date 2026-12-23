const express = require('express');
const User = require('../models/User');
const Notes = require('../models/Notes');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
var jwt = require('jsonwebtoken');
var fetchuser=require('../middleware/fetchuser');
const { JWT_SECRET } = require('../config');
//Route01: Create a user using: POST "/api/auth/createuser". No login required.
router.post(
  '/createuser',
  [
    body('name', 'Enter a valid Name').isLength({ min: 6 }),
    body('email', 'Enter a valid Email').isEmail(),
    body('password', 'Password must be at least 5 characters').isLength({ min: 5 })
  ],
  //if there are errors,return bad request and the errors
  async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    try {
      //check whether the user with this email exists already
      const salt = await bcrypt.genSalt(10);
      const secPass = await bcrypt.hash(req.body.password, salt);

      const user = await User.create({
        name: req.body.name,
        email: req.body.email,
        password: secPass,
      });
      const data = {
        user: {
          id: user.id
        }
      }
      const authToken = jwt.sign(data, JWT_SECRET);
      return res.status(201).json({ authToken });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(400).json({
          errors: [{ msg: 'Please enter a unique value for email', path: 'email' }]
        });
      }

      console.error('Error creating user:', error);
      return res.status(500).json({ error: 'Error creating user' });
    }
  }
);

//Route02:Authenticate a user using POST "/api/auth/login" .No login required
router.post('/login',
  [
    body('email', 'Enter a valid Email').isEmail(),
    body('password', 'Password cannot be blank').exists()
  ], async (req, res) => {

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { email, password } = req.body;
    try {
      let user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({ error: "Try to login with correct credentials" });
      }
      const passCompare = await bcrypt.compare(password, user.password);
      if (!passCompare) {
        return res.status(400).json({ error: "Try to login with correct credentials" });
      }
      const data = {
        user: {
          id: user.id
        }
      }
      const authToken = jwt.sign(data, JWT_SECRET);
      return res.json({ authToken });


    } catch (error) {
      console.error('Error logging in:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }

  })
//Route03: get logged in user details using:Post "/api/auth/getuser".Login reqiured.

router.post('/getuser', fetchuser, async (req, res) => {
    try {
        const userId = req.user.id;

        const user = await User.findById(userId).select("-password");

        if (!user) {
            return res.status(404).json({
                error: "User not found"
            });
        }

        res.status(200).json(user);

    } catch (error) {
        console.error("Get user error:", error);
        return res.status(500).json({
            error: "Internal server error"
        });
    }
});

router.put(
  '/updateuser',
  fetchuser,
  [
    body('name', 'Enter a valid Name').trim().isLength({ min: 6 }),
    body('email', 'Enter a valid Email').trim().isEmail()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const user = await User.findByIdAndUpdate(
        req.user.id,
        { $set: { name: req.body.name, email: req.body.email } },
        { new: true, runValidators: true }
      ).select('-password');

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      return res.json(user);
    } catch (error) {
      if (error.code === 11000) {
        return res.status(400).json({ error: 'That email address is already in use.' });
      }

      console.error('Error updating user:', error);
      return res.status(500).json({ error: 'Unable to update account details.' });
    }
  }
);

router.put(
  '/changepassword',
  fetchuser,
  [
    body('currentPassword', 'Current password is required').notEmpty(),
    body('newPassword', 'Password must be at least 5 characters').isLength({ min: 5 })
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const currentPasswordMatches = await bcrypt.compare(
        req.body.currentPassword,
        user.password
      );
      if (!currentPasswordMatches) {
        return res.status(400).json({ error: 'Current password is incorrect.' });
      }

      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(req.body.newPassword, salt);
      await user.save();

      return res.json({ success: 'Password updated successfully.' });
    } catch (error) {
      console.error('Error changing password:', error);
      return res.status(500).json({ error: 'Unable to change password.' });
    }
  }
);

router.delete(
  '/deleteuser',
  fetchuser,
  [body('password', 'Password is required').notEmpty()],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const passwordMatches = await bcrypt.compare(req.body.password, user.password);
      if (!passwordMatches) {
        return res.status(400).json({ error: 'Password is incorrect.' });
      }

      await Notes.deleteMany({ user: user._id });
      await User.deleteOne({ _id: user._id });

      return res.json({ success: 'Account and notes deleted successfully.' });
    } catch (error) {
      console.error('Error deleting user account:', error);
      return res.status(500).json({ error: 'Unable to delete account.' });
    }
  }
);

module.exports = router
