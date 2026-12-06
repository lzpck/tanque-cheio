import { forwardRef, useState } from "react";
import type { InputHTMLAttributes } from "react";

// Campo de senha com o botão "Mostrar/Ocultar". Existe para conferir a digitação (senha é o
// campo onde mais se erra sem ver) e é usado no login e no cadastro, por isso é um componente.
//
// forwardRef: deixa a página guardar uma "referência" ao <input> para chamar .focus() quando
// a validação achar um erro. Sem isso, a referência pararia neste componente.
//
// Alternativa: type="password" puro, sem botão. Mais simples, mas quem digita no celular
// não tem como conferir. O nome do botão muda ("Mostrar senha"/"Ocultar senha") para o leitor de tela dizer o que o clique fará; o texto visível é mais curto.
const PasswordField = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { id: string }>(
  function PasswordField({ id, ...inputProps }, ref) {
    const [visible, setVisible] = useState(false);
    return (
      <div className="field__control">
        {/* Visível, o campo vira type="text": desligamos maiúscula automática e corretor, que
            sublinhariam e poderiam alterar a senha. O tipo do componente proíbe passar "type",
            então só este controle decide se a senha aparece. */}
        <input
          id={id}
          ref={ref}
          type={visible ? "text" : "password"}
          autoCapitalize="off"
          spellCheck={false}
          {...inputProps}
        />
        <button
          type="button"
          className="field__toggle"
          aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
          aria-controls={id}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? "Ocultar" : "Mostrar"}
        </button>
      </div>
    );
  },
);

export default PasswordField;
