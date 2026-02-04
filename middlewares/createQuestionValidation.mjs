function createQuestionValidation(req, res, next){
  console.log("starting =",req.body)
  if (!req.body.title) {
    return res.status(400).json({
      message: "Invalid request data."
    })
  }

  if (!req.body.description) {
    return res.status(400).json({
      message: "Invalid request data."
    })
  }

  if (!req.body.category) {
    return res.status(400).json({
      message: "Invalid request data."
    })
  }

  next();
}

export default createQuestionValidation