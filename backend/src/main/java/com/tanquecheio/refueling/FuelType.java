package com.tanquecheio.refueling;

/**
 * Tipos de combustível que o app aceita. Um enum é uma lista fechada de valores: o
 * compilador impede que alguém escreva "gasolina" de um jeito e "Gasolina" de outro.
 * Os nomes ficam em inglês (convenção de código); a tela traduz para o usuário.
 */
public enum FuelType {
    GASOLINE,
    ETHANOL,
    DIESEL,
    /** Gás natural veicular (GNV). */
    CNG
}
