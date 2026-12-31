import { Form, Link, useNavigation } from "react-router";
import { buttonClass, inputClass } from "./styles";

type AuthFormProps = {
  title: string;
  passwordAutoComplete: "current-password" | "new-password";
  passwordHint?: string;
  result: { error?: string; notice?: string } | undefined;
  alternative: { text: string; label: string; to: string };
};

export function AuthForm(props: AuthFormProps) {
  const { title, passwordAutoComplete, passwordHint, result, alternative } = props;
  const isSubmitting = useNavigation().state === "submitting";
  return (
    <main>
      <title>{title}</title>
      <h1 className="text-2xl font-bold">{title}</h1>
      <Form method="post" noValidate className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="block font-medium">
            Email
          </label>
          <input id="email" name="email" type="email" autoComplete="email" className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className="block font-medium">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={passwordAutoComplete}
            aria-describedby={passwordHint && "password-hint"}
            className={inputClass}
          />
          {passwordHint && (
            <p id="password-hint" className="mt-1 text-sm text-slate-600">
              {passwordHint}
            </p>
          )}
        </div>
        <p role="alert" className="text-red-700 empty:hidden">
          {result?.error}
        </p>
        <p role="status" className="text-green-800 empty:hidden">
          {result?.notice}
        </p>
        <button type="submit" disabled={isSubmitting} className={buttonClass}>
          {title}
        </button>
      </Form>
      <p className="mt-6">
        {alternative.text}{" "}
        <Link to={alternative.to} className="inline-block py-3 text-blue-700 underline">
          {alternative.label}
        </Link>
      </p>
    </main>
  );
}
