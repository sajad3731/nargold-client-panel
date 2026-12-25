import React, { useState } from "react";
import { FileText } from "lucide-react";

import { pressable } from "@nargold/uikit";

import { terms } from "./constants";

const Desktop = () => {
  const [activeItem, setActiveItem] = useState(terms[0]);
  return (
    <section className="relative w-full overflow-hidden pt-[120px] pb-6">
      <div className="relative mx-auto flex w-full max-w-[1072px] flex-row items-start justify-between gap-x-6 px-4 pt-4">
        <div className="w-[330px] rounded-2xl bg-primary-foreground p-4">
          {terms.map((item) => (
            <div
              key={item.id}
              className={`flex w-full cursor-pointer items-center gap-x-2 rounded-xl p-3 ${item.id === activeItem.id ? "bg-muted" : "bg-transparent"}`}
              {...pressable(() => {
                setActiveItem(item);
              })}
            >
              <FileText
                className={`h-6 w-6 ${item.id === activeItem.id ? "text-foreground" : "text-muted-foreground"}`}
              />
              <div
                className={`text-sm font-medium ${item.id === activeItem.id ? "text-foreground" : "text-muted-foreground"}`}
              >
                {item.title}
              </div>
            </div>
          ))}
        </div>

        <div className="min-h-[860px] flex-1">
          <div className="flex items-center gap-x-2">
            <FileText className="h-6 w-6 text-brand" />
            <div className="text-lg font-bold text-foreground">{activeItem.title}</div>
          </div>

          <div className="mt-6 w-full">
            {activeItem.contents.map((item) => (
              <div key={item.id} className="mb-2 w-full">
                <div className="flex w-full items-start gap-x-2">
                  <div className="h-1.5 w-1.5 translate-y-2 rounded-full bg-foreground/80" />
                  <p className="flex-1 text-sm font-normal text-foreground">{item.text}</p>
                </div>
                {item.subitems != null && (
                  <div className="w-full pt-2 pr-10">
                    {item.subitems.map((subitem, subIndex) => (
                      <div key={subIndex} className="mb-2 flex w-full items-start gap-x-2">
                        <div className="h-1.5 w-1.5 translate-y-2 rounded-full border border-foreground/80" />
                        <p className="flex-1 text-sm font-normal text-foreground">{subitem}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Desktop;
