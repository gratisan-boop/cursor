import React from "react";
import { PageStateGate, useQueryState } from "./PageStates";

export function PageLayout(props: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  errorTitle?: string;
  errorDescription?: string;
}) {
  const state = useQueryState();

  return (
    <div>
      <div className="pageHeader">
        <div>
          <h1 className="pageTitle">{props.title}</h1>
          {props.subtitle ? <div className="pageSubtitle">{props.subtitle}</div> : null}
        </div>
        {props.actions ? <div className="toolbar">{props.actions}</div> : null}
      </div>

      <PageStateGate
        state={state}
        title={props.title}
        subtitle={props.subtitle}
        onRetry={() => window.location.reload()}
        emptyTitle={props.emptyTitle}
        emptyDescription={props.emptyDescription}
        errorTitle={props.errorTitle}
        errorDescription={props.errorDescription}
      >
        {props.children}
      </PageStateGate>
    </div>
  );
}

