-- =====================================================================
-- BANCO DE DADOS: Clube da Saúde Kids (Multi-Tenant SaaS Escolar)
-- Compatível com MySQL 5.7+ / 8.0+ / MariaDB (Hostinger cPanel / phpMyAdmin)
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `saude_kids` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `saude_kids`;

-- 1. TABELA DE ESCOLAS (Gerenciadas pelo Super Administrador do Sistema)
CREATE TABLE IF NOT EXISTS `escolas` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `nome` VARCHAR(150) NOT NULL,
  `cnpj` VARCHAR(25) NOT NULL,
  `responsavel_nome` VARCHAR(100) NOT NULL,
  `email` VARCHAR(120) NOT NULL,
  `telefone` VARCHAR(30) NOT NULL,
  `plano` ENUM('basico', 'pro', 'rede_completa') NOT NULL DEFAULT 'pro',
  `valor_mensalidade` DECIMAL(10,2) NOT NULL DEFAULT 490.00,
  `status` ENUM('active', 'pending', 'blocked') NOT NULL DEFAULT 'active',
  `dia_vencimento` INT NOT NULL DEFAULT 10,
  `proximo_vencimento` DATE NOT NULL,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. TABELA DE USUÁRIOS (Superadmin, Diretores e Professores)
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `escola_id` VARCHAR(50) NULL,
  `nome` VARCHAR(120) NOT NULL,
  `email` VARCHAR(120) NOT NULL UNIQUE,
  `senha_hash` VARCHAR(255) NOT NULL,
  `cargo` ENUM('superadmin', 'director', 'teacher') NOT NULL,
  `telefone` VARCHAR(30) NULL,
  `ativo` TINYINT(1) NOT NULL DEFAULT 1,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`escola_id`) REFERENCES `escolas`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. TABELA DE SALAS / TURMAS (Cadastradas pelo Diretor e geridas pelo Professor)
CREATE TABLE IF NOT EXISTS `salas` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `escola_id` VARCHAR(50) NOT NULL,
  `professor_id` VARCHAR(50) NOT NULL,
  `nome` VARCHAR(100) NOT NULL,
  `serie_ano` VARCHAR(50) NOT NULL,
  `ano_letivo` INT NOT NULL DEFAULT 2026,
  `conteudos_liberados` TEXT NOT NULL COMMENT 'JSON com IDs dos módulos liberados: ["teeth", "plate", ...]',
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`escola_id`) REFERENCES `escolas`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`professor_id`) REFERENCES `usuarios`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. TABELA DE ALUNOS (Cadastrados pelo Diretor e vinculados à Sala)
CREATE TABLE IF NOT EXISTS `alunos` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `escola_id` VARCHAR(50) NOT NULL,
  `sala_id` VARCHAR(50) NOT NULL,
  `nome` VARCHAR(120) NOT NULL,
  `matricula` VARCHAR(30) NOT NULL UNIQUE,
  `pin_acesso` VARCHAR(10) NOT NULL DEFAULT '1234',
  `idade` INT NOT NULL DEFAULT 5,
  `avatar` VARCHAR(10) NOT NULL DEFAULT '👧',
  `responsavel_nome` VARCHAR(100) NULL,
  `responsavel_telefone` VARCHAR(30) NULL,
  `estrelas` INT NOT NULL DEFAULT 15,
  `ativo` TINYINT(1) NOT NULL DEFAULT 1,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`escola_id`) REFERENCES `escolas`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`sala_id`) REFERENCES `salas`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. TABELA DE PROGRESSO E LIÇÕES DOS ALUNOS
CREATE TABLE IF NOT EXISTS `progresso_alunos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `aluno_id` VARCHAR(50) NOT NULL,
  `modulo_id` VARCHAR(30) NOT NULL,
  `fase_atual` INT NOT NULL DEFAULT 1,
  `pontos` INT NOT NULL DEFAULT 0,
  `completado` TINYINT(1) NOT NULL DEFAULT 0,
  `data_conclusao` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uk_aluno_modulo` (`aluno_id`, `modulo_id`),
  FOREIGN KEY (`aluno_id`) REFERENCES `alunos`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. TABELA DE MENSALIDADES E FATURAMENTO (Controle do Super Administrador)
CREATE TABLE IF NOT EXISTS `mensalidades` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `escola_id` VARCHAR(50) NOT NULL,
  `mes_referencia` VARCHAR(20) NOT NULL,
  `valor` DECIMAL(10,2) NOT NULL,
  `status` ENUM('pago', 'pendente', 'atrasado') NOT NULL DEFAULT 'pago',
  `data_vencimento` DATE NOT NULL,
  `data_pagamento` DATE NULL,
  `comprovante_url` VARCHAR(255) NULL,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`escola_id`) REFERENCES `escolas`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- DADOS INICIAIS (SEED) PARA LOGIN IMEDIATO
-- =====================================================================

-- 1. Escola Modelo
INSERT INTO `escolas` (`id`, `nome`, `cnpj`, `responsavel_nome`, `email`, `telefone`, `plano`, `valor_mensalidade`, `status`, `dia_vencimento`, `proximo_vencimento`)
VALUES (
  'esc_pequenos_gigantes',
  'Colégio Pequenos Gigantes',
  '12.345.678/0001-90',
  'Diretora Cláudia Martins',
  'diretoria@escola.com.br',
  '(11) 98765-4321',
  'pro',
  490.00,
  'active',
  10,
  DATE_ADD(CURRENT_DATE, INTERVAL 30 DAY)
) ON DUPLICATE KEY UPDATE `nome` = VALUES(`nome`);

-- 2. Usuários: Super Admin, Diretor, Professor
INSERT INTO `usuarios` (`id`, `escola_id`, `nome`, `email`, `senha_hash`, `cargo`, `telefone`)
VALUES 
  ('usr_admin_1', NULL, 'Super Administrador Geral', 'admin@saudekids.com.br', 'admin123', 'superadmin', '(11) 99999-0000'),
  ('usr_diretor_1', 'esc_pequenos_gigantes', 'Diretora Cláudia Martins', 'diretoria@escola.com.br', 'diretor123', 'director', '(11) 98765-4321'),
  ('usr_prof_1', 'esc_pequenos_gigantes', 'Professora Ana Beatriz', 'prof.ana@escola.com.br', 'prof123', 'teacher', '(11) 91234-5678')
ON DUPLICATE KEY UPDATE `nome` = VALUES(`nome`);

-- 3. Sala de Aula do Professor
INSERT INTO `salas` (`id`, `escola_id`, `professor_id`, `nome`, `serie_ano`, `ano_letivo`, `conteudos_liberados`)
VALUES (
  'sala_jardim_2',
  'esc_pequenos_gigantes',
  'usr_prof_1',
  'Jardim II - Turma Abelhinha',
  'Educação Infantil (4-5 anos)',
  2026,
  '["teeth","plate","hands","doctor","alphabet","memory","songs"]'
) ON DUPLICATE KEY UPDATE `nome` = VALUES(`nome`);

-- 4. Alunos Vinculados à Sala
INSERT INTO `alunos` (`id`, `escola_id`, `sala_id`, `nome`, `matricula`, `pin_acesso`, `idade`, `avatar`, `responsavel_nome`, `responsavel_telefone`, `estrelas`)
VALUES
  ('alu_sofia', 'esc_pequenos_gigantes', 'sala_jardim_2', 'Sofia Martins', '1001', '1234', 4, '👧', 'Mariana Martins', '(11) 98111-2233', 25),
  ('alu_lucas', 'esc_pequenos_gigantes', 'sala_jardim_2', 'Lucas Ribeiro', '1002', '1234', 5, '👦', 'Carlos Ribeiro', '(11) 98222-3344', 32),
  ('alu_davi', 'esc_pequenos_gigantes', 'sala_jardim_2', 'Davi Oliveira', '1003', '1234', 4, '🧒', 'Fernanda Oliveira', '(11) 98333-4455', 18)
ON DUPLICATE KEY UPDATE `nome` = VALUES(`nome`);

-- 5. Mensalidade em Dia
INSERT INTO `mensalidades` (`escola_id`, `mes_referencia`, `valor`, `status`, `data_vencimento`, `data_pagamento`)
VALUES
  ('esc_pequenos_gigantes', 'Outubro/2026', 490.00, 'pago', CURRENT_DATE, CURRENT_DATE)
ON DUPLICATE KEY UPDATE `status` = VALUES(`status`);
