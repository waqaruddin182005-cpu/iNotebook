const express = require('express');
const router = express.Router();
const fetchuser = require('../middleware/fetchuser');
const Notes = require('../models/Notes');
const { body, validationResult } = require('express-validator');


//Route01:get all the notes: GET "/api/notes/fetchallnotes". login required.
router.get('/fetchallnotes', fetchuser, async (req, res) => {
  try {
    const notes = await Notes.find({ user: req.user.id });
    res.json(notes);
  }
  catch (error) {
    console.error(error.message);
    res.status(500).send("Internal Server Error");
  }
});
//Route02:add a new note: POST "/api/notes/addnote". Login required.
router.post('/addnote', fetchuser,
  [
    body('title', 'Enter a valid title').isLength({ min: 3 }),
    body('description', 'Enter a valid description').isLength({ min: 5 })
  ], async (req, res) => {
    try {
      const { title, description, tag } = req.body;
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      const note = new Notes({
        title,
        description,
        tag,
        user: req.user.id
      });
      const savedNote = await note.save();

      return res.json(savedNote);

    } catch (error) {
      console.error(error.message);
      res.status(500).send("Internal Server Error");
    }

  })

//Route03:update an existing note: PUT "/api/notes/updatenote ". Login required.
router.put('/updatenote/:id', fetchuser,
  async (req, res) => {
  try {
    const { title, description, tag } = req.body;
    //create a newNote object
    const newNote = {};
    if (title) { newNote.title = title };
    if (description) { newNote.description = description };
    if (tag) { newNote.tag = tag };
    //find the note to be updated and update it
    let note=await Notes.findById(req.params.id);

    if(!note){
      return res.status(404).send("Not Found");
    }
    if(note.user.toString()!==req.user.id){
      return res.status(401).send("Not Allowed");
    }
    note = await Notes.findByIdAndUpdate(req.params.id,{$set:newNote},{new:true});
    res.json({note});
  }
  catch (error) {
    console.error(error.message);
    res.status(500).send("Internal Server Error");
  }
  
  })
//Route04:delete an existing note: DELETE "/api/notes/deletenote/:id". Login required.
router.delete('/deletenote/:id', fetchuser,
  async (req, res) => {
  try {
    //find the note to be deleted
    let note=await Notes.findById(req.params.id);

    if(!note){
      return res.status(404).send("Not Found");
    }
    //allow deletion only if user owns this note
    if(note.user.toString()!==req.user.id){
      return res.status(401).send("Not Allowed");
    }
    note = await Notes.findByIdAndDelete(req.params.id);
    res.json({"success": "Note deleted successfully", "note": note});
  }
  catch (error) {
    console.error(error.message);
    res.status(500).send("Internal Server Error");
  }
})


module.exports = router