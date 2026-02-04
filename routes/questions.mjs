import { Router } from "express";
import connectionPool from "../utils/db.mjs";
import createQuestionValidation from "../middlewares/createQuestionValidation.mjs";

const questionRouter = Router()

questionRouter.post("/", createQuestionValidation , async (req, res) => {
  const newQuestion = {...req.body}

  try {
    const result = await connectionPool.query(`
    insert into questions (title, description, category)
    values ($1, $2, $3)
    `,
    [
      newQuestion.title,
      newQuestion.description,
      newQuestion.category
    ])
    
    return res.status(201).json({
      message: "Question created successfully."
    })
  } catch {
    return res.status(500).json({
      message: "Unable to create question."
    })
  }
})

questionRouter.get("/", async (req, res) => {
  try {
    const result = await connectionPool.query(`
    select * from questions
    `)
    return res.status(201).json({
      data: result.rows
    })
  } catch (e) {
    return res.status(500).json({
      message: "Unable to fetch questions."
    })
  }
});

questionRouter.get("/search", async (req, res) => {
  try{
    const title = req.query.title;
    const category = req.query.category;
    
    // Validation: ต้องมีอย่างน้อย 1 parameter และไม่เป็น empty string
    if (!title && !category) {
      return res.status(400).json({
        message: "Invalid search parameters."
      })
    }
    
    const titleParam = title ? `%${title}%` : null;
    const categoryParam = category ? `%${category}%` : null;
    
    const result = await connectionPool.query(`
      select * from questions 
      where (title ilike $1 or $1 is null) and (category ilike $2 or $2 is null)
      `,[titleParam,categoryParam])

    res.status(200).json({data: result.rows})
  } catch (e) {
    console.log("error =",e)
    res.status(500).json({"message": "Unable to fetch a question."})
  }
})

questionRouter.get("/:questionId", async (req, res) => {
  try {
    const paramsQuestion = req.params.questionId
    const result = await connectionPool.query(`
      select * from questions where id = $1
      `,[paramsQuestion])
    if (result.rows.length === 0) {
      return res.status(400).json({
        message: "Question not found."
      })
    }

    return res.status(200).json({
      data: result.rows[0]
    })
  } catch (e) {
    console.log("e =",e)
    res.status(500).json({
      message: "Unable to fetch questions."
    })
  }
})

questionRouter.put("/:questionId", createQuestionValidation , async (req, res) => {
  try {
    const paramsQuestion = req.params.questionId
    const newQuestion = {...req.body}
    const result = await connectionPool.query(`
      update questions
      set title = $1,
          description = $2,
          category = $3
      where id = $4
      `,
      [
        newQuestion.title,
        newQuestion.description,
        newQuestion.category,
        paramsQuestion
      ])

    // ถ้า rowCount = 0 แสดงว่าไม่มี ID นี้อยู่ในฐานข้อมูล
    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "Question not found."
      })
    }  

    return res.status(200).json({  "message": "Question updated successfully."})
  } catch {
    res.status(500).json({"message": "Unable to fetch questions."})
  }
})

questionRouter.delete("/:questionId", async (req, res) => {
  try{
    const paramsQuestion = req.params.questionId
    const result = await connectionPool.query(`
      delete from questions
      where id = $1
      `,[paramsQuestion])
  
    // ถ้า rowCount = 0 แสดงว่าไม่มี ID นี้อยู่ในฐานข้อมูล
    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "Question not found."
      })
    }  

    return res.status(200).json({  "message": "Question post has been deleted successfully."})
  } catch {
    return res.status(500).json({"message": "Unable to fetch a question."})
  }
  
})

questionRouter.post("/:qusetionId/answers" , async (req, res) => {
  try {
    if (!req.body.content) return res.status(400).json({"message": "Invalid request data."})

    const questionId = req.params.qusetionId
    const newAnswer = {...req.body}

    const questionCheck = await connectionPool.query(
      `select id from questions where id = $1`,
      [questionId]
    )
    
    // ถ้าไม่มี question นี้ ส่ง 404
    if (questionCheck.rows.length === 0) {
      return res.status(404).json({
        message: "Question not found."
      })
    }
    

    const result = await connectionPool.query(`
      insert into answers (question_id, content)
      values ($1, $2)
      `,
      [
        questionId,
        newAnswer.content
      ])


    return res.status(200).json({"message": "Answer created successfully."})
  } catch (e) {
    console.log("error =",e)
    return res.status(500).json({"message": "Unable to create answers."})
  }
})

questionRouter.get("/:qusetionId/answers", async (req, res) => {
  try{
    const questionId = req.params.qusetionId

    const questionCheck = await connectionPool.query(`
      select * from questions where id = $1
      `,[questionId])
      
    if (questionCheck.rows.length === 0) {
      return res.status(404).json({"message": "Question not found."})
    }

    const result = await connectionPool.query(`
      select * from answers where question_id = $1
      `,[questionId])

    return res.status(200).json({data: result.rows})
  } catch {
    return res.status(500).json({"message": "Unable to fetch answers."})
  }
})

questionRouter.delete("/:qusetionId/answers", async (req, res) => {
  try {
    const questionId = req.params.qusetionId
    const checkQuestion = await connectionPool.query(`
      select id from questions
      where id = $1
      `,[questionId])

    if (checkQuestion.rows.length === 0) {
      return res.status(404).json({"message": "Question not found."})
    }

    const result = await connectionPool.query(`
      delete from answers
      where question_id = $1
      `,[questionId])

    return res.status(200).json({"message": "All answers for the question have been deleted successfully."})
  } catch {
    return res.status(500).json({"message": "Unable to delete answers."})
  }
})

questionRouter.post("/:questionId/vote", async (req, res) => {
  try{
    if (req.body.vote !== 1 && req.body.vote !== -1 ){
      return res.status(400).json({"message": "Invalid vote value."})
    }

    const questionId = req.params.questionId
    const checkQuestion = await connectionPool.query(`
      select id from questions
      where id = $1
      `,[questionId])
    
    if (checkQuestion.rows.lenth === 0) {
      return res.status(404).json({"message": "Question not found."})
    }

    const result = await connectionPool.query(`
      insert into question_votes (question_id, vote)
      values ($1, $2)
      `,[questionId,req.body.vote])

    return res.status(200).json({"message": "Vote on the question has been recorded successfully."})
  } catch {
    res.status(500).json({"message": "Unable to vote question."})
  }
})

export default questionRouter