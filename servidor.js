import express from "express"
import { conexao } from "./db.js"

const app = express()
const PORTA = 5000

app.use(express.json())

// ================= TESTE DB =================
app.get("/db", async (req, res)=>{
    const [resultado] = await conexao.query("SELECT 1 AS OK")
    res.json(resultado)
})

// ================= MATRICULAS =================

// listar todas (JOIN)
app.get("/matriculas", async(req, res)=>{
    const [resultado] = await conexao.query(`
        SELECT 
            matriculas.ID,
            alunos.NOME AS aluno,
            cursos.NOME_CURSO AS curso
        FROM matriculas
        INNER JOIN alunos 
            ON matriculas.ALUNO_ID = alunos.ID
        INNER JOIN cursos 
            ON matriculas.CURSO_ID = cursos.ID
    `)

    res.status(200).json(resultado)
})

// matrícula por ID
app.get("/matriculas/:codigo", async (req, res)=>{

    const id = Number(req.params.codigo)

    if(Number.isNaN(id)){
        return res.status(400).json({msg:"ID inválido"})
    }

    const [resultado] = await conexao.query(`
        SELECT 
            matriculas.ID,
            alunos.NOME AS aluno,
            cursos.NOME_CURSO AS curso
        FROM matriculas
        INNER JOIN alunos 
            ON matriculas.ALUNO_ID = alunos.ID
        INNER JOIN cursos 
            ON matriculas.CURSO_ID = cursos.ID
        WHERE matriculas.ID = ?
    `,[id])

    if(resultado.length === 0){
        return res.status(404).json({msg:"Matrícula não encontrada"})
    }

    res.status(200).json(resultado[0])
})

// criar matrícula (colocar aluno em curso)
app.post("/matriculas", async (req, res) => {

    const { aluno_id, curso_id } = req.body

    if(!aluno_id || !curso_id){
        return res.status(400).json({
            msg:"Informe aluno_id e curso_id"
        })
    }

    // verifica aluno
    const [aluno] = await conexao.query(
        "SELECT ID FROM alunos WHERE ID = ?",
        [aluno_id]
    )

    if(aluno.length === 0){
        return res.status(404).json({msg:"Aluno não existe"})
    }

    // verifica curso
    const [curso] = await conexao.query(
        "SELECT ID FROM cursos WHERE ID = ?",
        [curso_id]
    )

    if(curso.length === 0){
        return res.status(404).json({msg:"Curso não existe"})
    }

    const [resultado] = await conexao.query(
        "INSERT INTO matriculas (ALUNO_ID, CURSO_ID) VALUES (?, ?)",
        [aluno_id, curso_id]
    )

    res.status(201).json({
        msg:"Matrícula criada!",
        id: resultado.insertId
    })
})

// atualizar matrícula
app.put("/matriculas/:codigo", async (req,res)=>{

    const id = Number(req.params.codigo)
    const { aluno_id, curso_id } = req.body

    if(Number.isNaN(id)){
        return res.status(400).json({msg:"ID inválido"})
    }

    if(!aluno_id || !curso_id){
        return res.status(400).json({msg:"Informe aluno_id e curso_id"})
    }

    const [resultado] = await conexao.query(
        `UPDATE MATRICULAS
         SET ALUNO_ID = ?, CURSO_ID = ?
         WHERE ID = ?`,
        [aluno_id, curso_id, id]
    )

    if(resultado.affectedRows === 0){
        return res.status(404).json({msg:"Matrícula não encontrada"})
    }

    res.status(200).json({msg:"Matrícula atualizada"})
})

// ================= CURSOS =================

app.get("/cursos", async (req,res)=>{
    const [resultado] = await conexao.query(`
        SELECT ID, NOME_CURSO
        FROM CURSOS
        ORDER BY ID
    `)

    res.status(200).json(resultado)
})

app.get("/cursos/:codigo", async (req,res)=>{

    const id = Number(req.params.codigo)

    if(Number.isNaN(id)){
        return res.status(400).json({msg:"ID inválido"})
    }

    const [resultado] = await conexao.query(
        `SELECT ID, NOME_CURSO FROM CURSOS WHERE ID = ?`,
        [id]
    )

    if(resultado.length === 0){
        return res.status(404).json({msg:"Curso não encontrado"})
    }

    res.status(200).json(resultado[0])
})

app.post("/cursos", async (req,res)=>{

    const { nome } = req.body

    if(!nome){
        return res.status(400).json({
            msg:"Informe o nome do curso"
        })
    }

    const [resultado] = await conexao.query(
        `INSERT INTO CURSOS (NOME_CURSO) VALUES (?)`,
        [nome]
    )

    res.status(201).json({
        msg:"Curso cadastrado",
        id: resultado.insertId
    })
})

app.put("/cursos/:codigo", async (req,res)=>{

    const id = Number(req.params.codigo)
    const { nome } = req.body

    if(!nome){
        return res.status(400).json({msg:"Nome obrigatório"})
    }

    const [resultado] = await conexao.query(
        `UPDATE CURSOS SET NOME_CURSO = ? WHERE ID = ?`,
        [nome, id]
    )

    if(resultado.affectedRows === 0){
        return res.status(404).json({msg:"Curso não encontrado"})
    }

    res.status(200).json({msg:"Curso atualizado"})
})

// ================= ALUNOS =================

app.get("/alunos", async (req,res)=>{

    const nome = req.query.nome || ""

    const [resultado] = await conexao.query(
        `SELECT ID, NOME
         FROM ALUNOS
         WHERE NOME LIKE ?
         ORDER BY ID`,
        [`%${nome}%`]
    )

    res.status(200).json(resultado)
})

app.get("/alunos/:codigo", async (req,res)=>{

    const id = Number(req.params.codigo)

    const [resultado] = await conexao.query(
        `SELECT ID, NOME FROM ALUNOS WHERE ID = ?`,
        [id]
    )

    if(resultado.length === 0){
        return res.status(404).json({msg:"Aluno não encontrado"})
    }

    res.status(200).json(resultado[0])
})

app.post("/alunos", async (req,res)=>{

    const { nome } = req.body

    if(!nome){
        return res.status(400).json({msg:"Informe o nome"})
    }

    const [resultado] = await conexao.query(
        `INSERT INTO ALUNOS (NOME) VALUES (?)`,
        [nome]
    )

    res.status(201).json({
        msg:"Aluno cadastrado",
        id: resultado.insertId
    })
})

app.put("/alunos/:codigo", async (req,res)=>{

    const id = Number(req.params.codigo)
    const { nome } = req.body

    const [resultado] = await conexao.query(
        `UPDATE ALUNOS SET NOME = ? WHERE ID = ?`,
        [nome, id]
    )

    if(resultado.affectedRows === 0){
        return res.status(404).json({msg:"Aluno não encontrado"})
    }

    res.status(200).json({msg:"Aluno atualizado"})
})

app.delete("/alunos/:codigo", async (req,res)=>{

    const id = Number(req.params.codigo)

    const [resultado] = await conexao.query(
        `DELETE FROM ALUNOS WHERE ID = ?`,
        [id]
    )

    if(resultado.affectedRows === 0){
        return res.status(404).json({msg:"Aluno não encontrado"})
    }

    res.status(200).json({msg:"Aluno removido"})
})

// ================= ROOT =================

app.get("/", (req,res)=>{
    res.json({msg:"Bom dia!"})
})

// ================= SERVER =================

app.listen(PORTA, ()=>{
    console.log(`Servidor rodando em http://localhost:${PORTA}`)
})
