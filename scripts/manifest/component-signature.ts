import ts from "typescript";

/** The function itself, when the first declaration is only a signature above it. */
export const withBody = (declaration: ts.FunctionDeclaration): ts.FunctionDeclaration => {
  if (declaration.body || !declaration.name) return declaration;
  const own = declaration.getSourceFile().statements.find((each): each is ts.FunctionDeclaration => ts.isFunctionDeclaration(each) && each.name?.text === declaration.name!.text && each.body !== undefined);
  return own ?? declaration;
};

/**
 * The signature whose props the docs describe. A component that asks for what it needs (`src/lib/complete-props.ts`) has
 * a stricter signature above the function; its props are the ones of the function.
 */
export function componentSignature(symbol: ts.Symbol, type: ts.Type, checker: ts.TypeChecker): ts.Signature | undefined {
  const declaration = symbol.valueDeclaration;
  const isStricter = declaration && ts.isFunctionDeclaration(declaration) && !declaration.body;
  return isStricter ? checker.getSignatureFromDeclaration(withBody(declaration)) : type.getCallSignatures()[0];
}
