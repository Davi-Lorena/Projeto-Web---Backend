import { prisma } from "@/prisma/prisma"
import { AppError } from "@/utils/AppError"

interface JogadorData {
    nome: string
    time: string
    divisao: string
    gols: number
    posicao?: string
    fotoUrl?: string
}

interface FiltrosJogadores {
    busca?: string
    time?: string
    divisao?: string
}

class JogadoresService {
    async create(dados: JogadorData, userId: string) {

        const { nome, time, divisao, gols, posicao, fotoUrl } = dados

        // Campos opcionais que não vieram são salvos como null 
        const jogador = await prisma.jogador.create({
            data: {
                nome, 
                time,
                divisao,
                gols,
                posicao: posicao ?? null,
                fotoUrl: fotoUrl ?? null,
                userId
            }
        })

        return jogador
    }

    async findAll(userId: string, filtros: FiltrosJogadores) {

        const { busca, time, divisao } = filtros

        const jogadores = await prisma.jogador.findMany({
            where: {
                userId, // cada usuário só enxerga os jogadores que cadastrou
                nome: busca ? { contains: busca} : undefined,
                time: time || undefined,
                divisao: divisao || undefined
            },
            orderBy: [{ gols: "desc" }, {nome: "asc"}]
        })
        
        return jogadores
    }

    async findTimes(userId: string) {
        
        const resultado = await prisma.jogador.findMany({
            where: { userId },
            select: { time: true },
            distinct: ["time"],
            orderBy: { time: "asc" } 
        })

        return resultado.map((item) => item.time)
    }

    async findById(id: string, userId: string) {

        const jogador = await prisma.jogador.findFirst({
            where: { id, userId }
        })

        if (!jogador) {
            throw new AppError("Jogador não encontrado", 404)
        }

        return jogador
    }

    async update(id: string, userId: string, dados: JogadorData) {

        // Garante que o jogador existe e pertence ao usuário antes de atualizar
        await this.findById(id, userId)

        const { nome, time, divisao, gols, posicao, fotoUrl } = dados
        
        const jogador = await prisma.jogador.update({
            where: { id },
            data: {
                nome,
                time,
                divisao,
                gols,
                posicao: posicao ?? null,
                fotoUrl: fotoUrl ?? null
            }    
        })

        return jogador
    }

    async delete(id: string, userId: string) {

        await this.findById(id, userId) 

        await prisma.jogador.delete({
            where: { id }
        })
    }
}

export { JogadoresService }