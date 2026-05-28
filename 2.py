import pygame
import sys

# Inicia o pygame
pygame.init()

# Tamanho da tela
largura = 800
altura = 600

# Cria a janela
tela = pygame.display.set_mode((largura, altura))
pygame.display.set_caption("Pessoa Andando")

# Cores
BRANCO = (255, 255, 255)
PRETO = (0, 0, 0)
AZUL = (0, 100, 255)

# Posição do personagem
x = 100
y = 300

# Velocidade
velocidade = 5

# Relógio do jogo
clock = pygame.time.Clock()

# Loop principal
while True:
    clock.tick(60)

    # Eventos
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            pygame.quit()
            sys.exit()

    # Teclas pressionadas
    teclas = pygame.key.get_pressed()

    if teclas[pygame.K_LEFT]:
        x -= velocidade

    if teclas[pygame.K_RIGHT]:
        x += velocidade

    if teclas[pygame.K_UP]:
        y -= velocidade

    if teclas[pygame.K_DOWN]:
        y += velocidade

    # Fundo
    tela.fill(BRANCO)

    # Cabeça
    pygame.draw.circle(tela, PRETO, (x, y), 20)

    # Corpo
    pygame.draw.line(tela, PRETO, (x, y + 20), (x, y + 80), 5)

    # Braços
    pygame.draw.line(tela, PRETO, (x - 30, y + 40), (x + 30, y + 40), 5)

    # Pernas
    pygame.draw.line(tela, PRETO, (x, y + 80), (x - 20, y + 120), 5)
    pygame.draw.line(tela, PRETO, (x, y + 80), (x + 20, y + 120), 5)

    # Atualiza a tela
    pygame.display.update()