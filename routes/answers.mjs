import { Router } from "express";
import connectionPool from "../utils/db.mjs";

const answersRouter = Router()

answersRouter.post("/:answerId/vote", async (req, res) => {
  try {
    if (req.body.vote !== 1 && req.body.vote !== -1 ){
      return res.status(400).json({"message": "Invalid vote value."})
    }

    const answerId = req.params.answerId
    const checkAnswer = await connectionPool.query(`
      select answer_id from answer_votes
      where answer_id = $1
      `,[answerId])
      
    if (checkAnswer.rows.length === 0){
      return res.status(404).json({"message": "Answer not found."})
    }

    const result = await connectionPool.query(`
      insert into answer_votes (answer_id, vote)
      values ($1, $2)
      `,[answerId,req.body.vote])

    return res.status(200).json({"message": "Vote on the answer has been recorded successfully."})
  } catch {
    return res.status(500).json({"message": "Unable to vote answer."})
  }
})

export default answersRouter