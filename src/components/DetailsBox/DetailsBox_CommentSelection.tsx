import { useState, useEffect } from "react";
import CommentRegion from "../../CommentRegion";
import SelectableObject from "../../SelectableObject";
import StateManager from "../../managers/StateManager";
import { useActionStack } from "../../utilities/ActionStackUtilities";
import { CoreListItem, CoreListItem_Left, ListItem } from "../ListItem";
import NodeWrapper from "../../NodeWrapper";

interface DetailsBox_CommentSelectionProps {
  comments: CommentRegion[];
}

interface DetailsBox_CommentNodeProps {
  comments: CommentRegion[];
  node: NodeWrapper;
}

function DetailsBox_CommentNode(props: DetailsBox_CommentNodeProps) {
  const node: NodeWrapper = props.node;
  const comments: CommentRegion[] = props.comments;

  const allInclude: boolean = comments.every((comment: CommentRegion) => {
    return comment.isNodeInCommentGroup(node);
  });
  const noneInclude: boolean = comments.every((comment: CommentRegion) => {
    return !comment.isNodeInCommentGroup(node);
  });

  const [nodeIsIncluded, setNodeIsIncluded] = useState(
    noneInclude ? false : allInclude || undefined,
  );

  let updateNodeIsIncluded = (isIncluded: boolean) => {
    setNodeIsIncluded(isIncluded);

    if (isIncluded) {
      comments.forEach((t: CommentRegion) => {
        if (t.isNodeInCommentGroup(node)) return;
        StateManager.addNodeToComment(t, node);
      });
    } else {
      comments.forEach((t: CommentRegion) => {
        if (!t.isNodeInCommentGroup(node)) return;
        StateManager.removeNodeFromComment(t, node);
      });
    }
  };

  const [_, currentStackLocation] = useActionStack();
  useEffect(() => {
    setNodeIsIncluded(noneInclude ? false : allInclude || undefined);
  }, [currentStackLocation]);

  let includeNodeInput = (
    <input
      type="checkbox"
      id="is-node-associated"
      name="is-node-associated"
      checked={nodeIsIncluded}
      ref={(input) => {
        if (input) {
          input.indeterminate = nodeIsIncluded === undefined;
        }
      }}
      onChange={(e) => updateNodeIsIncluded(e.target.checked)}
    ></input>
  );

  return (
    <ListItem
      key={node.id}
      title={node.labelText}
      rightContent={includeNodeInput}
    />
  );
}

/**
 * Creates the UI for modifying one or more comments, including its description, associated nodes, and color
 * accepting node, and whether it is the designated start node.
 * @param props
 * @param {CommentRegion[]} comments
 * all the selected comments
 * @returns
 */
export default function DetailsBox_CommentSelection(
  props: DetailsBox_CommentSelectionProps,
) {
  const comments = props.comments as CommentRegion[];

  const [commentText, setCommentText] = useState(comments[0].text);
  const [regionColor, setRegionColor] = useState(comments[0].color);

  let updateText = (newText: string) => {
    comments.forEach((c: CommentRegion) => (c.text = newText)); // Directly override the comment text to make it change for editing.
    setCommentText(newText);
  };

  let updateCommentText = () => {
    if (comments.some((e: CommentRegion) => e.text != commentText))
      StateManager.setCommentRegionText(comments, commentText);
  };

  let updateColor = (newColor: string) => {
    setRegionColor(newColor);
    comments.forEach((c) => c.setKonvaColors(newColor));
  };

  const [_, currentStackLocation] = useActionStack();
  useEffect(() => {
    setCommentText(comments[0].text);
    setRegionColor(comments[0].color);
  }, [currentStackLocation]);

  let commentTextInput = (
    <input
      className="float-right align-bottom bg-transparent text-right"
      type="text"
      placeholder="description"
      value={commentText}
      onChange={(e) => updateText(e.target.value)}
      onBlur={(e) => updateCommentText()}
    ></input>
  );

  let regionColorInput = (
    <input
      className="float-right align-bottom bg-transparent text-right"
      type="color"
      value={regionColor}
      onChange={(e) => updateColor(e.target.value)}
      onBlur={() => StateManager.setCommentRegionColor(comments, regionColor)}
    ></input>
  );

  let allInsideNodes: NodeWrapper[] = StateManager.nodeWrappers.filter(
    (node: NodeWrapper) => {
      return comments.every((comment: CommentRegion) => {
        return comment.isNodeInRect(node);
      });
    },
  );

  return (
    <div className="flex flex-col">
      <div className="font-medium text-2xl mb-2">Comment Region</div>
      <div className="divide-y mb-3">
        <ListItem title="Comment" rightContent={commentTextInput} />
        <ListItem title="Color" rightContent={regionColorInput} />
      </div>

      <div className="mt-3 ml-1 mb-1 text-left">Associated Nodes</div>
      <div className="divide-y mb-3">
        {allInsideNodes.map((node: NodeWrapper) => (
          <DetailsBox_CommentNode comments={comments} node={node} />
        ))}
      </div>
    </div>
  );
}
